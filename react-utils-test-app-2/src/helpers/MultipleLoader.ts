// used only when the discoveredfiles needs to be imported
// if only the list of discovery files is needed, a Vite plugin must be used from /pugins
// do not forget to declare the plugin in /src/vote-env.d.ts

class MultipleLoader {
    imports: Record<string, unknown>;
    output: Record<string, unknown>;

    constructor(what: string) {
        this.imports = this.getImports(what);
        this.output = this.getOutput(this.imports);
    }

    getOutput(imports: Record<string, unknown>): Record<string, unknown> {
        let out: Record<string, unknown> = {};

        Object.keys(imports).forEach((key) => {
            out = {
                ...out,
                ...(imports[key] as Record<string, unknown>),
            };
        });

        return out;
    }

    getImports(what: string): Record<string, unknown> {
        switch (what) {
            case 'reducers':
                return this.importAll(
                    import.meta.glob('../reducers/*.{js,ts}', {
                        eager: true,
                    }),
                    ['reducers-index.js', 'reducers-index.ts']
                );

            case 'actions':
                return this.importAll(
                    import.meta.glob('../actions/*.{js,ts}', {
                        eager: true,
                    }),
                    ['types.ts', 'types.js']
                );

            case 'components':
                return this.importAll(
                    import.meta.glob('../components/*.{jsx,tsx}', {
                        eager: true,
                    })
                );

            default:
                return {};
        }
    }

    importAll(
        modules: Record<string, unknown>,
        exclude: string[] = []
    ): Record<string, unknown> {
        return Object.fromEntries(
            Object.entries(modules).filter(
                ([path]) =>
                    !exclude.some((file) => path.endsWith(file))
            )
        );
    }
}

export default MultipleLoader;