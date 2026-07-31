class MultipleLoader {
  constructor(what) {
    this.imports = this.getImports(what);
    this.output = this.getOutput(this.imports);
  }

  getOutput(i) {
    let out = {};
    Object.keys(i).forEach((key) => {
      out = { ...out, ...i[key] };
    });
    return out;
  }

  getImports(w) {
    const importAll = (modules) =>
      Object.values(modules).map((m) => m.default ?? m);

    switch (w) {
      case "mui-props": {
        const modules = import.meta.glob("../props/mui/**/*.js", {
          eager: true,
        });
        return importAll(modules);
      }

      case "mui-hocs": {
        const modules = import.meta.glob("../hoc/mui/**/*.{js,jsx}", {
          eager: true,
        });
        return importAll(modules);
      }

      default:
        return [];
    }
  }
}

export default MultipleLoader;