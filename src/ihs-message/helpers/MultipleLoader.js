class MultipleLoader {
  constructor(what) {
    this.output = this.load(what);
  }

  load(what) {
    switch (what) {
      case "messages": {
        const modules = import.meta.glob("../data/*.json", {
          eager: true,
          import: "default",
        });

        const merged = {};

        for (const file of Object.values(modules)) {
          for (const [key, value] of Object.entries(file)) {
            merged[key] = {
              ...(merged[key] || {}),
              ...value,
            };
          }
        }

        return merged;
      }

      default:
        return {};
    }
  }
}

export default MultipleLoader;