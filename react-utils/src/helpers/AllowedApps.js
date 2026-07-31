import * as apps from '../data/allowed-apps.json';

class AllowedApps {
    constructor(app) {
        this.allowed = this.checkApp(app);
    }

    checkApp(a) {
        //allow all apps
        // to be activated only when building a custom version of react-utils
        // for the public version (from npm), this option is disabled
        let result = true 
        Object.keys(apps).forEach((app) => {
            if (app === a) {
                result = true;
                return result;
            }
        });
        return result;
    }
}

export default AllowedApps;