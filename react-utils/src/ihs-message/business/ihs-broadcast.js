import * as utilities from '../../helpers/utilities';

import MultipleLoader from '../helpers/MultipleLoader';

class IHSBroadcast {
    constructor(message) {
        this.messageObj = message.messageObj;
        this.messages = new MultipleLoader("messages").output;
        this.validMessage = this.validate(message);
        this.forSnack = this.broadcast(message, this.validMessage);
    }

    validate(m) {
        if (this.messageObj) return true;  
        if (typeof this.messages[m.who] === 'undefined') return false;
        if (typeof this.messages[m.who][m.what] === 'undefined') return false;
        return true;
    }

    getSnackConf(m) {
        const anchorOrigin = { vertical: 'bottom', horizontal: 'right' };
        let hideIconVariant = false;
        let variant = m.type;
        let preventDuplicate = true;

        let persist = m.type === 'error' ? true : false;

        const conf = {
            ...{ anchorOrigin: anchorOrigin },
            ...{ hideIconVariant: hideIconVariant },
            ...{ variant: variant },
            ...{ preventDuplicate: preventDuplicate },
            ...{ persist: persist }
        };

        return conf;
    }

    broadcast(m, v) {
        let now = new Date();
        let timestamp = utilities.timestampCrt(now);
        let forSnack = {};
        let snackConf = {};
        if (v) {
            // custom message object; 
            // ignores the message id and does not look for the message info in the embedded json files loaded in this.messages
            if (this.messageObj) {
                if (this.messageObj.hasConsole) {
                    const output = timestamp + '(' + m.who + ') ' + utilities.stripAndSanitize(this.messageObj.consoleMessage)
                    utilities.consolePrint(output);
                }
                if (this.messageObj.hasSnack) {
                    forSnack = {
                        type: utilities.stripAndSanitize(this.messageObj.type),
                        snackMessage: utilities.stripAndSanitize(this.messageObj.snackMessage),
                        hasDoc: this.messageObj.hasDoc,
                        docLink: utilities.isSafeUrl(utilities.stripAndSanitize(this.messageObj.docLink)) && utilities.stripAndSanitize(this.messageObj.docLink),
                        supportLink: utilities.isSafeUrl(utilities.stripAndSanitize(this.messageObj.supportLink)) && utilities.stripAndSanitize(this.messageObj.supportLink),
                        snackConf: snackConf = this.getSnackConf(this.messageObj)
                    };
                }
                else {
                    forSnack = false;
                }
            }
            // one of the messages loaded in this.messages identified by the module and index
            else {
                if (this.messages[m.who][m.what].hasConsole) {
                    let output = typeof m.customMessage === 'undefined'
                        ? timestamp + '(' + m.who + '/' + m.what + ') ' + utilities.stripAndSanitize(this.messages[m.who][m.what].consoleMessage)
                        : timestamp + '(' + m.who + '/' + m.what + ') ' + utilities.stripAndSanitize(this.messages[m.who][m.what].consoleMessage + ' ' + m.customMessage);
                    utilities.consolePrint(output);
                }
                if (this.messages[m.who][m.what].hasSnack) {
                    forSnack = {
                        module: utilities.stripAndSanitize(m.who),
                        code: utilities.stripAndSanitize(m.what),
                        type: utilities.stripAndSanitize(this.messages[m.who][m.what].type),
                        hasSnack: this.messages[m.who][m.what].hasSnack,
                        snackMessage: utilities.stripAndSanitize(this.messages[m.who][m.what].snackMessage),
                        hasDoc: this.messages[m.who][m.what].hasDoc,
                        docLink: utilities.isSafeUrl(utilities.stripAndSanitize(this.messages[m.who][m.what].docLink)) && utilities.stripAndSanitize(this.messages[m.who][m.what].docLink),
                        supportLink: utilities.isSafeUrl(utilities.stripAndSanitize(this.messages[m.who][m.what].supportLink)) && utilities.stripAndSanitize(this.messages[m.who][m.what].supportLink),
                        snackConf: snackConf = this.getSnackConf(this.messages[m.who][m.what])
                    };
                }
                else {
                    forSnack = false;
                }
            }
        }
        else {
            /*
            // ignoring unkown broadcasts
            if ( !this.messageObj ) {
                let known_who, known_what;
                known_who = typeof this.messages[m.who] === 'undefined' ? ' (unknown) ' : ' (known) ';
                known_what = typeof this.messages[m.who] === 'undefined' ? ' (unknown) ' : typeof this.messages[m.who][m.what] === 'undefined' ? ' (unknown) ' : ' (known) ';
                utilities.consolePrint(
                    timestamp +
                    'Unknown broadcast originated by:\n* module: ' + m.who + known_who +
                    '\n* with the code: ' + m.what + known_what
                );
                forSnack = false;
            }
            */
           forSnack = false;
        }
        return forSnack;
    }
}


export default IHSBroadcast;
