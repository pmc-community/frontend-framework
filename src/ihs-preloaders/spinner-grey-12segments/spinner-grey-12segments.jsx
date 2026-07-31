import preloader from "../img/spinner-grey-12segments.gif?inline"; //inline force embedding the imported resource to the bundle 
import styles from "../styles/components/SpinnerGrey12Segments.scss?inline";

// spinners are exported as html and needs to be converted to React components in the consumer app
const SpinnerGrey12Segments = {
    displayName: 'SpinnerGrey12Segments',
    html: `<style>${styles}</style><div class="ihsPreloaderContainer"><img class="ihsPreloader" src="${preloader}" alt="Loading ..." /></div>`,
    mount(targetEl) {
        targetEl.innerHTML = this.html;
    },
    unmount(targetEl) {
        targetEl.innerHTML = '';
    }
};

export default SpinnerGrey12Segments;