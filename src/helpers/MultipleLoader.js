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
        switch (w) {
            case 'reducers': {
                // First pattern includes all .js files, second pattern excludes reducers-index.js
                const modules = import.meta.glob([
                    '../redux-reducers/*.js',
                    '!../redux-reducers/reducers-index.js'
                ], { eager: true });
                
                return Object.values(modules);
            }
            case 'actions': {
                // First pattern includes all .js files, second pattern excludes types.js
                const modules = import.meta.glob([
                    '../redux-actions/*.js',
                    '!../redux-actions/types.js'
                ], { eager: true });
                
                return Object.values(modules);
            }
            default: 
                return {};
        }
    }
}

export default MultipleLoader;