import java.net.URL;
import java.util.ArrayDeque;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.jar.JarEntry;
import java.util.jar.JarFile;
import java.util.stream.Stream;
import jdk.internal.org.objectweb.asm.ClassReader;
import jdk.internal.org.objectweb.asm.AnnotationVisitor;
import jdk.internal.org.objectweb.asm.ClassVisitor;
import jdk.internal.org.objectweb.asm.Handle;
import jdk.internal.org.objectweb.asm.Label;
import jdk.internal.org.objectweb.asm.FieldVisitor;
import jdk.internal.org.objectweb.asm.MethodVisitor;
import jdk.internal.org.objectweb.asm.Opcodes;
import jdk.internal.org.objectweb.asm.RecordComponentVisitor;
import jdk.internal.org.objectweb.asm.Type;
import jdk.internal.org.objectweb.asm.signature.SignatureReader;
import jdk.internal.org.objectweb.asm.signature.SignatureVisitor;
import jdk.internal.org.objectweb.asm.util.TraceSignatureVisitor;

public class JavadocApiDump {

    public static void main(String[] args) throws Exception {
        Path libDir = Paths.get(args[1]);
        Map<String, Map<String, Object>> all = new TreeMap<>();
        for (int i = 2; i < args.length; i++) {
            String[] spec = args[i].split("=", 2);
            List<String> prefixes = spec.length > 1 ? List.of(spec[1].split(",")) : List.of("");
            try (JarFile jar = new JarFile(libDir.resolve(spec[0]).toFile())) {
                for (JarEntry e : Collections.list(jar.entries())) {
                    String n = e.getName();
                    if (!n.endsWith(".class") || n.contains("-") || prefixes.stream().noneMatch(n::startsWith)) {
                        continue;
                    }
                    Map<String, Object> c = new ClassDump().read(jar.getInputStream(e).readAllBytes());
                    if (c != null) {
                        c.put("jar", spec[0]);
                        all.put((String) c.get("internal"), c);
                    }
                }
            }
        }
        Map<String, Map<String, Object>> api = new TreeMap<>();
        for (String name : all.keySet()) {
            if (isApi(all, name)) {
                api.put(name, all.get(name));
            }
        }
        Map<String, Map<String, Object>> missing = findMissing(api, libDir);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("classes", new ArrayList<>(api.values()));
        out.put("missing", new ArrayList<>(missing.values()));
        Files.writeString(Paths.get(args[0]), json(out), StandardCharsets.UTF_8);
    }

    static boolean isApi(Map<String, Map<String, Object>> all, String name) {
        Map<String, Object> c = all.get(name);
        if (c == null || Boolean.TRUE.equals(c.get("local"))) {
            return false;
        }
        int access = (Integer) c.get("access");
        if ((access & (Opcodes.ACC_PUBLIC | Opcodes.ACC_PROTECTED)) == 0) {
            return false;
        }
        String outer = (String) c.get("outerInternal");
        return outer == null || isApi(all, outer);
    }

    static Map<String, Map<String, Object>> findMissing(Map<String, Map<String, Object>> api, Path libDir) throws Exception {
        List<URL> urls = new ArrayList<>();
        try (Stream<Path> s = Files.list(libDir)) {
            for (Path p : (Iterable<Path>) s.filter(p -> p.toString().endsWith(".jar"))::iterator) {
                urls.add(p.toUri().toURL());
            }
        }
        Map<String, Map<String, Object>> missing = new TreeMap<>();
        try (URLClassLoader loader = new URLClassLoader(urls.toArray(new URL[0]), ClassLoader.getPlatformClassLoader())) {
            for (Map<String, Object> c : api.values()) {
                for (String ref : list(c.remove("refs"))) {
                    if (!api.containsKey(ref) && !missing.containsKey(ref) && loader.getResource(ref + ".class") == null) {
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("name", javaType(ref.replace('/', '.')));
                        m.put("kind", "class");
                        missing.put(ref, m);
                    }
                }
            }
        }
        for (Map<String, Object> c : api.values()) {
            for (String ref : list(c.remove("interfacesInternal"))) {
                if (missing.containsKey(ref)) {
                    missing.get(ref).put("kind", "interface");
                }
            }
            for (String ref : list(c.remove("throwsInternal"))) {
                if (missing.containsKey(ref)) {
                    missing.get(ref).put("kind", "exception");
                }
            }
        }
        return missing;
    }

    @SuppressWarnings("unchecked")
    static List<String> list(Object o) {
        return (List<String>) o;
    }

    static String javaType(String s) {
        return s.replace('$', '.');
    }

    static String typeOf(String desc, String sig) {
        if (sig == null) {
            return javaType(Type.getType(desc).getClassName());
        }
        TraceSignatureVisitor v = new TraceSignatureVisitor(0);
        new SignatureReader(sig).acceptType(v);
        return orObject(javaType(v.getDeclaration()));
    }

    static String orObject(String type) {
        return type.isEmpty() ? "java.lang.Object" : type;
    }

    static List<String> splitTop(String s) {
        List<String> parts = new ArrayList<>();
        int depth = 0;
        int start = 0;
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '<') {
                depth++;
            } else if (ch == '>') {
                depth--;
            } else if (ch == ',' && depth == 0) {
                parts.add(s.substring(start, i).trim());
                start = i + 1;
            }
        }
        if (!s.substring(start).isBlank()) {
            parts.add(s.substring(start).trim());
        }
        return parts;
    }

    static String literal(String desc, Object v) {
        switch (desc) {
            case "Z":
                return ((Integer) v) != 0 ? "true" : "false";
            case "C":
                return "(char) " + v;
            case "J":
                return v + "L";
            case "F": {
                float f = (Float) v;
                return Float.isNaN(f) ? "0.0f / 0.0f" : Float.isInfinite(f) ? (f > 0 ? "1.0f / 0.0f" : "-1.0f / 0.0f") : f + "f";
            }
            case "D": {
                double d = (Double) v;
                return Double.isNaN(d) ? "0.0d / 0.0d" : Double.isInfinite(d) ? (d > 0 ? "1.0d / 0.0d" : "-1.0d / 0.0d") : d + "d";
            }
            case "Ljava/lang/String;":
                return quote((String) v);
            default:
                return String.valueOf(v);
        }
    }

    static String quote(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char ch : s.toCharArray()) {
            if (ch == '"' || ch == '\\') {
                b.append('\\').append(ch);
            } else if (ch < 0x20 || ch == 0x7f) {
                b.append(String.format("\\%03o", (int) ch));
            } else {
                b.append(ch);
            }
        }
        return b.append('"').toString();
    }

    static String annotationLiteral(Object v) {
        if (v.getClass().isArray()) {
            List<String> items = new ArrayList<>();
            for (int i = 0; i < java.lang.reflect.Array.getLength(v); i++) {
                items.add(annotationLiteral(java.lang.reflect.Array.get(v, i)));
            }
            return "{" + String.join(", ", items) + "}";
        }
        if (v instanceof String) {
            return quote((String) v);
        }
        if (v instanceof Type) {
            return javaType(((Type) v).getClassName()) + ".class";
        }
        if (v instanceof Character) {
            return "(char) " + (int) (Character) v;
        }
        if (v instanceof Long) {
            return v + "L";
        }
        if (v instanceof Float) {
            return literal("F", v);
        }
        if (v instanceof Double) {
            return literal("D", v);
        }
        return String.valueOf(v);
    }

    static int topLevelParen(String s) {
        int depth = 0;
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '<') {
                depth++;
            } else if (ch == '>') {
                depth--;
            } else if (ch == '(' && depth == 0) {
                return i;
            }
        }
        return -1;
    }

    static List<String> mods(int access, boolean isInterfaceMember, boolean isMethod) {
        List<String> m = new ArrayList<>();
        m.add((access & Opcodes.ACC_PUBLIC) != 0 || isInterfaceMember ? "public" : "protected");
        if ((access & Opcodes.ACC_ABSTRACT) != 0 && !isInterfaceMember) {
            m.add("abstract");
        }
        if ((access & Opcodes.ACC_STATIC) != 0 && !(isInterfaceMember && !isMethod)) {
            m.add("static");
        }
        if ((access & Opcodes.ACC_FINAL) != 0 && !(isInterfaceMember && !isMethod)) {
            m.add("final");
        }
        if (isInterfaceMember && isMethod && (access & (Opcodes.ACC_ABSTRACT | Opcodes.ACC_STATIC)) == 0) {
            m.add("default");
        }
        return m;
    }

    static class ClassDump extends ClassVisitor {
        final Map<String, Object> c = new LinkedHashMap<>();
        final List<Map<String, Object>> fields = new ArrayList<>();
        final List<Map<String, Object>> methods = new ArrayList<>();
        final Map<String, String> inits = new LinkedHashMap<>();
        final TreeSet<String> refs = new TreeSet<>();
        final TreeSet<String> throwsRefs = new TreeSet<>();
        String internal;
        int access;
        boolean isInterface;
        boolean isEnum;
        boolean isInner;
        boolean isRecord;
        final List<Map<String, Object>> components = new ArrayList<>();
        final List<String> metaAnnotations = new ArrayList<>();

        ClassDump() {
            super(Opcodes.ASM9);
        }

        Map<String, Object> read(byte[] bytes) {
            new ClassReader(bytes).accept(this, ClassReader.SKIP_DEBUG | ClassReader.SKIP_FRAMES);
            if (Boolean.TRUE.equals(c.get("local"))) {
                return null;
            }
            for (Map<String, Object> f : fields) {
                String init = inits.get(f.get("name"));
                if (init != null && f.get("value") == null) {
                    f.put("init", init);
                }
            }
            c.put("access", access);
            c.put("kind", (access & Opcodes.ACC_ANNOTATION) != 0 ? "annotation" : isEnum ? "enum" : isInterface ? "interface" : isRecord ? "record" : "class");
            if (isRecord) {
                c.put("components", components);
            }
            if ((access & Opcodes.ACC_ANNOTATION) != 0) {
                c.put("annotations", metaAnnotations);
            }
            c.put("deprecated", (access & Opcodes.ACC_DEPRECATED) != 0);
            c.put("fields", fields);
            c.put("methods", methods);
            c.put("refs", new ArrayList<>(refs));
            c.put("throwsInternal", new ArrayList<>(throwsRefs));
            return c;
        }

        void addRefs(String s, boolean isType) {
            if (s == null) {
                return;
            }
            SignatureVisitor v = new SignatureVisitor(Opcodes.ASM9) {
                @Override
                public void visitClassType(String name) {
                    refs.add(name);
                }
            };
            if (isType) {
                new SignatureReader(s).acceptType(v);
            } else {
                new SignatureReader(s).accept(v);
            }
        }

        @Override
        public void visit(int version, int acc, String name, String sig, String superName, String[] interfaces) {
            internal = name;
            access = acc;
            isInterface = (acc & Opcodes.ACC_INTERFACE) != 0;
            isEnum = (acc & Opcodes.ACC_ENUM) != 0;
            isRecord = (acc & Opcodes.ACC_RECORD) != 0;
            c.put("internal", name);
            c.put("name", javaType(name.replace('/', '.')));
            c.put("pkg", name.contains("/") ? name.substring(0, name.lastIndexOf('/')).replace('/', '.') : "");
            c.put("superInternal", superName);
            String header;
            if (sig != null) {
                TraceSignatureVisitor v = new TraceSignatureVisitor(acc);
                new SignatureReader(sig).accept(v);
                header = javaType(v.getDeclaration());
                addRefs(sig, false);
            } else {
                StringBuilder b = new StringBuilder();
                if (superName != null && !superName.equals("java/lang/Object")) {
                    b.append(" extends ").append(javaType(superName.replace('/', '.')));
                }
                for (int i = 0; i < interfaces.length; i++) {
                    b.append(i == 0 ? (isInterface ? " extends " : " implements ") : ", ").append(javaType(interfaces[i].replace('/', '.')));
                }
                header = b.toString();
            }
            if (superName != null) {
                refs.add(superName);
            }
            Collections.addAll(refs, interfaces);
            c.put("interfacesInternal", List.of(interfaces));
            c.put("header", header);
        }

        @Override
        public AnnotationVisitor visitAnnotation(String desc, boolean visible) {
            String type = Type.getType(desc).getClassName();
            if (!List.of("java.lang.annotation.Retention", "java.lang.annotation.Target", "java.lang.annotation.Documented", "java.lang.annotation.Inherited").contains(type)) {
                return null;
            }
            List<String> values = new ArrayList<>();
            AnnotationVisitor collect = new AnnotationVisitor(Opcodes.ASM9) {
                @Override
                public void visitEnum(String name, String enumDesc, String value) {
                    values.add(Type.getType(enumDesc).getClassName() + "." + value);
                }
            };
            return new AnnotationVisitor(Opcodes.ASM9) {
                @Override
                public void visitEnum(String name, String enumDesc, String value) {
                    collect.visitEnum(name, enumDesc, value);
                }

                @Override
                public AnnotationVisitor visitArray(String name) {
                    return collect;
                }

                @Override
                public void visitEnd() {
                    String args = type.endsWith(".Target") ? "({" + String.join(", ", values) + "})" : values.isEmpty() ? "" : "(" + values.get(0) + ")";
                    metaAnnotations.add("@" + type + args);
                }
            };
        }

        @Override
        public void visitInnerClass(String name, String outerName, String innerName, int acc) {
            if (!name.equals(internal)) {
                return;
            }
            if (outerName == null || innerName == null) {
                c.put("local", true);
                return;
            }
            access = acc | (access & Opcodes.ACC_DEPRECATED);
            isInner = (acc & Opcodes.ACC_STATIC) == 0 && (acc & Opcodes.ACC_INTERFACE) == 0;
            c.put("outerInternal", outerName);
            c.put("simpleName", innerName);
            c.put("static", (acc & Opcodes.ACC_STATIC) != 0);
        }

        @Override
        public RecordComponentVisitor visitRecordComponent(String name, String desc, String sig) {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("name", name);
            r.put("type", typeOf(desc, sig));
            components.add(r);
            addRefs(desc, true);
            addRefs(sig, true);
            return null;
        }

        @Override
        public FieldVisitor visitField(int acc, String name, String desc, String sig, Object value) {
            if ((acc & Opcodes.ACC_SYNTHETIC) != 0 || (acc & (Opcodes.ACC_PUBLIC | Opcodes.ACC_PROTECTED)) == 0) {
                return null;
            }
            Map<String, Object> f = new LinkedHashMap<>();
            f.put("name", name);
            f.put("mods", mods(acc, isInterface, false));
            f.put("type", typeOf(desc, sig));
            if (value != null) {
                f.put("value", literal(desc, value));
            }
            if ((acc & Opcodes.ACC_ENUM) != 0) {
                f.put("enumConstant", true);
            }
            if ((acc & Opcodes.ACC_DEPRECATED) != 0) {
                f.put("deprecated", true);
            }
            addRefs(desc, true);
            addRefs(sig, true);
            fields.add(f);
            return null;
        }

        @Override
        public MethodVisitor visitMethod(int acc, String name, String desc, String sig, String[] exceptions) {
            if (name.equals("<clinit>")) {
                return new ClinitVisitor();
            }
            if ((acc & (Opcodes.ACC_SYNTHETIC | Opcodes.ACC_BRIDGE)) != 0 || (acc & (Opcodes.ACC_PUBLIC | Opcodes.ACC_PROTECTED)) == 0) {
                return null;
            }
            if (isEnum && (name.equals("values") && desc.startsWith("()") || name.equals("valueOf") && desc.equals("(Ljava/lang/String;)L" + internal + ";"))) {
                return null;
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("name", name);
            m.put("mods", mods(acc, isInterface, true));
            String typeParams = "";
            List<String> params;
            String returns;
            List<String> throwsList = new ArrayList<>();
            if (sig != null) {
                TraceSignatureVisitor v = new TraceSignatureVisitor(0);
                new SignatureReader(sig).accept(v);
                String decl = javaType(v.getDeclaration());
                int open = topLevelParen(decl);
                typeParams = decl.substring(0, open).trim();
                params = splitTop(decl.substring(open + 1, decl.lastIndexOf(')')));
                returns = orObject(javaType(v.getReturnType()));
                if (v.getExceptions() != null) {
                    throwsList.addAll(splitTop(javaType(v.getExceptions())));
                }
            } else {
                params = new ArrayList<>();
                for (Type t : Type.getArgumentTypes(desc)) {
                    params.add(javaType(t.getClassName()));
                }
                if (name.equals("<init>") && isInner && !params.isEmpty()) {
                    params.remove(0);
                }
                returns = javaType(Type.getReturnType(desc).getClassName());
            }
            if (throwsList.isEmpty() && exceptions != null) {
                for (String e : exceptions) {
                    throwsList.add(javaType(e.replace('/', '.')));
                }
            }
            if ((acc & Opcodes.ACC_VARARGS) != 0 && !params.isEmpty()) {
                String last = params.get(params.size() - 1);
                if (last.endsWith("[]")) {
                    params.set(params.size() - 1, last.substring(0, last.length() - 2) + "...");
                }
            }
            m.put("typeParams", typeParams);
            m.put("returns", returns);
            m.put("params", params);
            m.put("throws", throwsList);
            if ((acc & Opcodes.ACC_DEPRECATED) != 0) {
                m.put("deprecated", true);
            }
            addRefs(desc, false);
            addRefs(sig, false);
            if (exceptions != null) {
                Collections.addAll(refs, exceptions);
                Collections.addAll(throwsRefs, exceptions);
            }
            methods.add(m);
            return (access & Opcodes.ACC_ANNOTATION) != 0 ? new DefaultVisitor(m) : null;
        }

        class ClinitVisitor extends MethodVisitor {
            final ArrayDeque<String> stack = new ArrayDeque<>();

            ClinitVisitor() {
                super(Opcodes.ASM9);
            }

            List<String> pop(int n) {
                List<String> values = new ArrayList<>();
                for (int i = 0; i < n; i++) {
                    values.add(0, stack.pop());
                }
                return values;
            }

            @Override
            public void visitInsn(int opcode) {
                if (opcode == Opcodes.ACONST_NULL) {
                    stack.push("null");
                } else {
                    stack.clear();
                }
            }

            @Override
            public void visitLdcInsn(Object value) {
                if (value instanceof String) {
                    stack.push(quote((String) value));
                } else {
                    stack.clear();
                }
            }

            @Override
            public void visitFieldInsn(int opcode, String owner, String name, String desc) {
                if (opcode == Opcodes.GETSTATIC) {
                    stack.push(owner.equals(internal) ? name : javaType(owner.substring(owner.lastIndexOf('/') + 1)) + "." + name);
                    return;
                }
                if (opcode == Opcodes.PUTSTATIC && owner.equals(internal) && stack.size() == 1) {
                    inits.put(name, stack.pop());
                }
                stack.clear();
            }

            @Override
            public void visitMethodInsn(int opcode, String owner, String name, String desc, boolean itf) {
                int n = Type.getArgumentTypes(desc).length;
                if (opcode == Opcodes.INVOKESTATIC && owner.endsWith("/PropertyUtil") && name.equals("getSchemaProperty") && stack.size() >= n) {
                    stack.push("PropertyUtil.getSchemaProperty(" + String.join(", ", pop(n)) + ")");
                } else {
                    stack.clear();
                }
            }

            @Override
            public void visitInvokeDynamicInsn(String name, String desc, Handle bsm, Object... args) {
                int n = Type.getArgumentTypes(desc).length;
                if (!name.equals("makeConcatWithConstants") || stack.size() < n || args.length == 0 || !(args[0] instanceof String)) {
                    stack.clear();
                    return;
                }
                List<String> values = pop(n);
                List<String> parts = new ArrayList<>();
                StringBuilder literal = new StringBuilder();
                int k = 0;
                for (char ch : ((String) args[0]).toCharArray()) {
                    if (ch == '\u0001') {
                        if (literal.length() > 0) {
                            parts.add(quote(literal.toString()));
                            literal.setLength(0);
                        }
                        parts.add(values.get(k++));
                    } else {
                        literal.append(ch);
                    }
                }
                if (literal.length() > 0) {
                    parts.add(quote(literal.toString()));
                }
                stack.push(String.join(" + ", parts));
            }

            @Override
            public void visitIntInsn(int opcode, int operand) {
                stack.clear();
            }

            @Override
            public void visitVarInsn(int opcode, int index) {
                stack.clear();
            }

            @Override
            public void visitTypeInsn(int opcode, String type) {
                stack.clear();
            }

            @Override
            public void visitJumpInsn(int opcode, Label label) {
                stack.clear();
            }
        }

        class DefaultVisitor extends MethodVisitor {
            final Map<String, Object> method;

            DefaultVisitor(Map<String, Object> method) {
                super(Opcodes.ASM9);
                this.method = method;
            }

            @Override
            public AnnotationVisitor visitAnnotationDefault() {
                List<String> values = new ArrayList<>();
                return new AnnotationVisitor(Opcodes.ASM9) {
                    @Override
                    public void visit(String name, Object value) {
                        values.add(annotationLiteral(value));
                    }

                    @Override
                    public void visitEnum(String name, String desc, String value) {
                        values.add(javaType(Type.getType(desc).getClassName()) + "." + value);
                    }

                    @Override
                    public AnnotationVisitor visitArray(String name) {
                        return this;
                    }

                    @Override
                    public void visitEnd() {
                        method.put("defaultValue", values.size() == 1 ? values.get(0) : "{" + String.join(", ", values) + "}");
                    }
                };
            }
        }
    }

    static String json(Object o) {
        if (o == null) {
            return "null";
        }
        if (o instanceof String) {
            String s = (String) o;
            StringBuilder b = new StringBuilder("\"");
            for (char ch : s.toCharArray()) {
                if (ch == '"' || ch == '\\') {
                    b.append('\\').append(ch);
                } else if (ch < 0x20) {
                    b.append(String.format("\\u%04x", (int) ch));
                } else {
                    b.append(ch);
                }
            }
            return b.append('"').toString();
        }
        if (o instanceof Map) {
            StringBuilder b = new StringBuilder("{");
            for (Map.Entry<?, ?> e : ((Map<?, ?>) o).entrySet()) {
                if (b.length() > 1) {
                    b.append(',');
                }
                b.append(json(String.valueOf(e.getKey()))).append(':').append(json(e.getValue()));
            }
            return b.append('}').toString();
        }
        if (o instanceof List) {
            StringBuilder b = new StringBuilder("[");
            for (Object x : (List<?>) o) {
                if (b.length() > 1) {
                    b.append(',');
                }
                b.append(json(x));
            }
            return b.append(']').toString();
        }
        return String.valueOf(o);
    }
}
