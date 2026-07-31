import React, { Component, createRef } from "react";
import Link from '@mui/material/Link';
import Divider from "@mui/material/Divider";
import { mergeProps } from '../../helpers/utilities';

// legacy, may be moved to generic HOCBuild(...) eventually
const smallButtonWithLink = (buttonDefaultProps, buttonClass, linkDefaultProps, linkClass) => (WrappedComponent) => {
    return class extends Component {

        constructor(props) {
            super(props);
        }

        render() {

            // DO NOT MUTATE THE WRAPPED COMPONENT !!!!
            // resulting component shall take all props from the wrapped component
            // otherwise, as example, onClick will not work anymore for resulted buttons
            // that's the meaning of {...this.props} below
            let allProps = { ...this.props, ...buttonDefaultProps };

            return (
                <WrappedComponent {...allProps} className={buttonClass}
                    children={<Link className={linkClass} href={this.props.link} {...linkDefaultProps}>{this.props.label}</Link>}
                />
            );
        }
    };
};

// legacy, may be moved to generic HOCBuild(...) eventually
const smallButton = (buttonDefaultProps, buttonClass) => (WrappedComponent) => {
    return class extends Component {

        constructor(props) {
            super(props);
        }

        render() {
            let allProps = { ...this.props, ...buttonDefaultProps };

            return (
                <WrappedComponent {...allProps} className={buttonClass}>
                    {this.props.label}
                </WrappedComponent>
            );
        }
    };
};

// just for example, not used, generic HOCBuild(...) is used 
const leftFullWidthDrawer = (drawerDefaultProps, customDrawerClass=null) => (WrappedComponent) => {
    return class extends Component {
        render() {

            // <-- restProps is what is left after extracting children
            // ...restX in destructuring means "give me an object of everything not explicitly named before it"
            const { children, ...restProps } = this.props; 
            const { children: defaultChildren, ...restDefaultProps } = drawerDefaultProps;

            const allProps = { ...restDefaultProps, ...restProps };

            return customDrawerClass 
                ? (
                    <WrappedComponent {...allProps} className={customDrawerClass}>
                        {children ?? defaultChildren}
                    </WrappedComponent>
                )
                : (
                    <WrappedComponent {...allProps}>
                        {children ?? defaultChildren}
                    </WrappedComponent>
                )

        }
    };
};

// include also some default methods for open/close the drawer
// canot use the generic HOCBuild(...) because the methods are specific to the component, so a custom HOC builder must be used
const leftFullWidthDrawerExt = (drawerDefaultProps, customDrawerClass = null) => (WrappedComponent) => {
    return class extends Component {
        state = {
            open: false,
        };

        openDrawer = () => {
            this.setState({ open: true });
        };

        closeDrawer = () => {
            this.setState({ open: false });
        };

        // generic setter — consumer can update any known or new field
        updateState = (partialState) => {
            this.setState(partialState);
        };

        // generic getter — consumer can get the state
        readState = () => {
            return this.getState();
        };

        render() {
            const { children, ...restProps } = this.props;
            const { children: defaultChildren, ...restDefaultProps } = drawerDefaultProps;

            const allProps = {
                ...restDefaultProps,
                ...restProps,
                // these always win — internal state/methods can't be overridden by props
                open: this.state.open,
                onClose: this.closeDrawer,
            };

            return customDrawerClass
            ? (
                <WrappedComponent {...allProps} className={customDrawerClass}>
                    {children ?? defaultChildren}
                    <Divider />
                </WrappedComponent>
            )
            : (
                <WrappedComponent {...allProps}>
                    {children ?? defaultChildren}
                </WrappedComponent>
            );
        }
    };
};

const defaultDataGrid = (defaultDataGridProps, customGridClass = null) => (WrappedComponent) => {
    return class extends Component {
        
        constructor(props) {
            super(props);
    
            this.apiRef = createRef();
            this.storageKey = `ihs-grid-${this.props.gridId || "default"}`;
        }
        
        componentDidMount() {
            const savedState = localStorage.getItem(this.storageKey);

            if (!savedState) {
                return;
            }

            // Wait until the grid has mounted
            requestAnimationFrame(() => {
                try {
                    this.apiRef.current?.restoreState(JSON.parse(savedState));
                } catch (e) {
                    console.warn("Failed to restore grid state", e);
                }
            });
        }

        // generic setter — consumer can update any known or new field
        updateState = (partialState) => {
            this.setState(partialState);
        };

        // generic getter — consumer can get the state
        readState = () => {
            return this.getState();
        };

        saveState = () => {
            if (!this.apiRef.current) {
                return;
            }

            try {
                const state = this.apiRef.current.exportState();

                localStorage.setItem(
                    this.storageKey,
                    JSON.stringify(state)
                );
            } catch (e) {
                console.warn("Failed to save grid state", e);
            }
        };


        render() {
            const { children, ...restProps } = this.props;
            const { children: defaultChildren, ...restDefaultProps } = defaultDataGridProps;
            const allProps = {
                ...restDefaultProps,
                ...restProps,
                // these always win — internal state/methods can't be overridden by props
                saveState: this.saveState,
                apiRef: this.apiRef
            };

            return customGridClass
                ? (<WrappedComponent 
                    {...allProps}
                    getRowHeight = {() => 'auto'}
                    getRowClassName={(params) =>
                        params.indexRelativeToCurrentPage % 2 === 0
                            ? "even"
                            : "odd"
                    }
                    className={customGridClass} 
                    onColumnVisibilityModelChange={this.saveState}
                    onColumnWidthChange={this.saveState}
                    onColumnOrderChange={this.saveState}
                    onColumnResize={this.saveState}
                    onFilterModelChange={this.saveState}
                    onSortModelChange={this.saveState}
                    onPaginationModelChange={this.saveState}
                    onDensityChange={this.saveState}    
                />)
                : (<WrappedComponent 
                    {...allProps}
                    getRowHeight = {() => 'auto'}
                    getRowClassName={(params) =>
                        params.indexRelativeToCurrentPage % 2 === 0
                            ? "even"
                            : "odd"
                    }
 
                    onColumnVisibilityModelChange={this.saveState}
                    onColumnWidthChange={this.saveState}
                    onColumnOrderChange={this.saveState}
                    onColumnResize={this.saveState}
                    onFilterModelChange={this.saveState}
                    onSortModelChange={this.saveState}
                    onPaginationModelChange={this.saveState}
                    onDensityChange={this.saveState}
                />);    
        };
    }
}

// THIS CAN BE USED FOR ANY HOC, BUT IT DOES NOT DEFINE DEFAULT METHODS
// DEFAULT METHODS ARE SPECIFIC TO EACH COMPONENT, SO A SPECIFIC HOC BUILDER MUST BE USED (SEE leftFullWidthDrawerExt)
const HOCBuild = (
    componentDefaultProps, // <-- taken from props/mui/...  
    customClass = null, // <-- a CSS class to be applied to component, usually taken from styles/components/...
    beforeComponent = null, // <-- to be rendered before the HOC
    afterComponent = null, // <-- to be rendered after the HOC, don't forget to give null as arg for beforeComponent when using this arg
    hocChildrenBefore = null, // <-- children provided as args to be always be rendered before all other children
    hocChildrenAfter = null // <-- children provided as args to be always be rendered after all other children
) => (WrappedComponent) => {

    return class extends Component {
        render() {

            // <-- restProps is what is left after extracting children
            // ...restX in destructuring means "give me an object of everything not explicitly named before it"
            const { children, ...restProps } = this.props; 
            const { children: defaultChildren, ...restDefaultProps } = componentDefaultProps;

            //const allProps = { ...restDefaultProps, ...restProps }; // <-- shallow merge props; may miss deeper levels
            const allProps = mergeProps(restDefaultProps, restProps); // <-- deep merge props

            return customClass 
                ? (
                    <>
                    {beforeComponent}
                    <WrappedComponent {...allProps} className={customClass}>
                        {hocChildrenBefore}
                        {children ?? defaultChildren}
                        {hocChildrenAfter}
                    </WrappedComponent>
                    {afterComponent}
                    </>
                )
                : (
                    <>
                    {beforeComponent}
                    <WrappedComponent {...allProps}>
                        {hocChildrenBefore}
                        {children ?? defaultChildren}
                        {hocChildrenAfter}         
                    </WrappedComponent>
                    {afterComponent}
                    </>
                )

        }
    };
};

export {
    HOCBuild,
    defaultDataGrid, 
    smallButtonWithLink, 
    smallButton, 
    leftFullWidthDrawer, 
    leftFullWidthDrawerExt 
};
