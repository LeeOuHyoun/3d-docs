import com.sun.source.tree.*;
import com.sun.source.util.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.regex.*;
import java.util.stream.*;
import javax.lang.model.element.*;
import javax.lang.model.type.*;
import javax.tools.*;

public class JavadocUsage {

    record Example(String jpo, String method, String anchor, long line, String code, int rank) {}

    static final Pattern TOKEN = Pattern.compile("(\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*')|(?:\\s|//[^\\r\\n]*|/\\*(?s:.*?)\\*/)+");

    public static void main(String[] args) throws Exception {
        List<Path> files = Files.readAllLines(Paths.get(args[0])).stream().map(l -> Paths.get(l.replace("\"", ""))).sorted().toList();
        Set<String> keys = new HashSet<>(Files.readAllLines(Paths.get(args[3])));
        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        StandardJavaFileManager fm = compiler.getStandardFileManager(null, null, StandardCharsets.UTF_8);
        String cp;
        try (Stream<Path> jars = Files.list(Paths.get(args[2]))) {
            cp = jars.map(Path::toString).filter(p -> p.endsWith(".jar")).sorted().collect(Collectors.joining(java.io.File.pathSeparator));
        }
        List<String> options = List.of("-cp", cp, "-sourcepath", args[1] + java.io.File.pathSeparator + args[5], "-encoding", "UTF-8", "-proc:none", "-implicit:none", "-XDshould-stop.ifError=FLOW", "-Xmaxerrs", "1");
        JavacTask task = (JavacTask) compiler.getTask(null, fm, d -> {}, options, null, fm.getJavaFileObjectsFromPaths(files));
        List<CompilationUnitTree> units = new ArrayList<>();
        task.parse().forEach(units::add);
        task.analyze();
        Trees trees = Trees.instance(task);
        SourcePositions positions = trees.getSourcePositions();
        var types = task.getTypes();
        var elements = task.getElements();

        Map<String, Integer> calls = new TreeMap<>();
        Map<String, Set<String>> callers = new HashMap<>();
        Map<String, List<Example>> found = new HashMap<>();
        int[] unresolved = {0};

        for (CompilationUnitTree unit : units) {
            String jpo = Paths.get(unit.getSourceFile().toUri()).getFileName().toString().replace(".java", "");
            CharSequence source = unit.getSourceFile().getCharContent(true);
            new TreePathScanner<Void, Void>() {
                @Override public Void visitMethodInvocation(MethodInvocationTree t, Void v) {
                    hit(t, t.getMethodSelect(), t.getArguments());
                    return super.visitMethodInvocation(t, v);
                }

                @Override public Void visitNewClass(NewClassTree t, Void v) {
                    hit(t, t.getIdentifier(), t.getArguments());
                    return super.visitNewClass(t, v);
                }

                @Override public Void visitMemberReference(MemberReferenceTree t, Void v) {
                    hit(t, t, List.of());
                    return super.visitMemberReference(t, v);
                }

                void hit(ExpressionTree call, Tree name, List<? extends ExpressionTree> arguments) {
                    long start = positions.getStartPosition(unit, call);
                    long end = positions.getEndPosition(unit, call);
                    if (start < 0 || end < 0) return;
                    Element element = trees.getElement(getCurrentPath());
                    if (!(element instanceof ExecutableElement x) || x.asType().getKind() == TypeKind.ERROR
                            || x.getParameters().stream().anyMatch(p -> p.asType().getKind() == TypeKind.ERROR)) {
                        unresolved[0]++;
                        return;
                    }
                    TypeElement owner = (TypeElement) x.getEnclosingElement();
                    boolean unknownArgument = arguments.stream().anyMatch(a -> {
                        TypeMirror type = trees.getTypeMirror(new TreePath(getCurrentPath(), a));
                        return type == null || type.getKind() == TypeKind.ERROR;
                    });
                    if (unknownArgument && owner.getEnclosedElements().stream().filter(e -> e.getKind() == x.getKind() && e.getSimpleName().equals(x.getSimpleName())
                            && (((ExecutableElement) e).isVarArgs() || ((ExecutableElement) e).getParameters().size() == arguments.size())).count() > 1) {
                        unresolved[0]++;
                        return;
                    }
                    String key = elements.getBinaryName(owner).toString().replace('.', '/') + "#" + x.getSimpleName() + "("
                            + x.getParameters().stream().map(p -> typeName(p.asType())).collect(Collectors.joining(",")) + ")";
                    if (!keys.contains(key)) return;
                    calls.merge(key, 1, Integer::sum);
                    callers.computeIfAbsent(key, k -> new HashSet<>()).add(jpo);

                    if (name.toString().matches("this|super")) return;
                    TreePath statement = getCurrentPath();
                    while (statement != null && !(statement.getLeaf() instanceof StatementTree)) statement = statement.getParentPath();
                    String code = null;
                    if (statement != null) {
                        Tree leaf = statement.getLeaf();
                        if (leaf instanceof ExpressionStatementTree || leaf instanceof VariableTree || leaf instanceof ReturnTree || leaf instanceof ThrowTree) {
                            code = text(leaf);
                            if (code != null && !code.endsWith(";")) code = null;
                        }
                    }
                    if (code == null) code = text(call);
                    if (code == null) return;

                    String method = "";
                    String anchor = "";
                    for (TreePath p = getCurrentPath(); p.getParentPath() != null; p = p.getParentPath()) {
                        if (p.getLeaf() instanceof MethodTree inner && p.getParentPath().getLeaf() instanceof ClassTree c) method = c.getSimpleName() + "." + inner.getName();
                        if (!(p.getParentPath().getLeaf() instanceof ClassTree) || p.getParentPath().getParentPath().getLeaf() != unit) continue;
                        if (p.getLeaf() instanceof MethodTree && trees.getElement(p) instanceof ExecutableElement m) {
                            method = m.getSimpleName().toString();
                            if (method.equals("<init>")) method = m.getEnclosingElement().getSimpleName().toString();
                            if (m.getModifiers().contains(Modifier.PUBLIC) || m.getModifiers().contains(Modifier.PROTECTED)) {
                                List<String> params = m.getParameters().stream().map(q -> imported(typeName(types.erasure(q.asType())))).collect(Collectors.toList());
                                if (m.isVarArgs()) params.set(params.size() - 1, params.get(params.size() - 1).replaceFirst("\\[\\]$", "..."));
                                anchor = m.getSimpleName() + "(" + String.join(",", params) + ")";
                            }
                        }
                    }
                    long line = unit.getLineMap().getLineNumber(positions.getEndPosition(unit, name) - 1);
                    boolean receiver = call instanceof NewClassTree || name instanceof MemberSelectTree s && (x.getModifiers().contains(Modifier.STATIC)
                            ? trees.getElement(new TreePath(new TreePath(getCurrentPath(), s), s.getExpression())) instanceof TypeElement
                            : !s.getExpression().toString().matches("this|super"));
                    boolean named = arguments.stream().allMatch(a -> a instanceof IdentifierTree || a instanceof MemberSelectTree);
                    boolean declared = code.endsWith(";") && statement.getLeaf() instanceof VariableTree v && (v.getInitializer() == call || v.getInitializer() instanceof TypeCastTree cast && cast.getExpression() == call);
                    int rank = (unknownArgument ? 16 : 0) + (receiver ? 0 : 8) + (code.endsWith(";") ? 0 : 4) + (named ? 0 : 2) + (declared ? 0 : 1);
                    found.computeIfAbsent(key, k -> new ArrayList<>()).add(new Example(jpo, method, anchor, line, code, rank));
                }

                String imported(String type) {
                    String name = type.replace("[]", "");
                    return unit.getImports().stream().map(i -> i.getQualifiedIdentifier().toString()).filter(i -> i.endsWith("." + name))
                            .findFirst().map(i -> i + type.substring(name.length())).orElse(type);
                }

                String text(Tree tree) {
                    boolean[] nested = {false};
                    new TreeScanner<Void, Void>() {
                        @Override public Void visitBlock(BlockTree t, Void v) { nested[0] = true; return null; }
                        @Override public Void visitLambdaExpression(LambdaExpressionTree t, Void v) { nested[0] = true; return null; }
                        @Override public Void visitNewClass(NewClassTree t, Void v) {
                            if (t.getClassBody() != null) nested[0] = true;
                            return super.visitNewClass(t, v);
                        }
                    }.scan(tree, null);
                    long start = positions.getStartPosition(unit, tree);
                    long end = positions.getEndPosition(unit, tree);
                    if (nested[0] || start < 0 || end < 0) return null;
                    String code = TOKEN.matcher(source.subSequence((int) start, (int) end))
                            .replaceAll(m -> m.group(1) == null ? " " : Matcher.quoteReplacement(m.group(1))).trim();
                    return code.length() > 160 ? null : code;
                }
            }.scan(unit, null);
        }

        StringJoiner out = new StringJoiner(",\n", "{\n", "\n}\n");
        for (var entry : calls.entrySet()) {
            List<Example> candidates = found.getOrDefault(entry.getKey(), new ArrayList<>());
            candidates.sort(Comparator.comparingInt(Example::rank).thenComparingInt(e -> e.code().length()).thenComparing(Example::jpo).thenComparingLong(Example::line));
            Set<String> jpos = new HashSet<>();
            Set<String> codes = new HashSet<>();
            StringJoiner examples = new StringJoiner(",", "[", "]");
            for (Example e : candidates) {
                if (jpos.size() == 3) break;
                if (jpos.contains(e.jpo()) || codes.contains(e.code())) continue;
                jpos.add(e.jpo());
                codes.add(e.code());
                examples.add("{\"jpo\":" + quote(e.jpo()) + ",\"method\":" + quote(e.method()) + ",\"anchor\":" + quote(e.anchor()) + ",\"line\":" + e.line() + ",\"code\":" + quote(e.code()) + "}");
            }
            out.add(quote(entry.getKey()) + ":{\"calls\":" + entry.getValue() + ",\"files\":" + callers.get(entry.getKey()).size() + ",\"examples\":" + examples + "}");
        }
        Files.writeString(Paths.get(args[4]), out.toString(), StandardCharsets.UTF_8);
        System.out.println(unresolved[0]);
    }

    static String typeName(TypeMirror type) {
        if (type instanceof ArrayType array) return typeName(array.getComponentType()) + "[]";
        if (type instanceof DeclaredType declared) return ((TypeElement) declared.asElement()).getQualifiedName().toString();
        if (type instanceof javax.lang.model.type.TypeVariable variable) return variable.asElement().getSimpleName().toString();
        return type.getKind().isPrimitive() ? type.getKind().name().toLowerCase(Locale.ROOT) : type.toString();
    }

    static String quote(String text) {
        StringBuilder out = new StringBuilder("\"");
        for (char ch : text.toCharArray()) {
            if (ch == '"' || ch == '\\') out.append('\\').append(ch);
            else if (ch < 0x20) out.append(String.format("\\u%04x", (int) ch));
            else out.append(ch);
        }
        return out.append('"').toString();
    }
}
