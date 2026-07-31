import React, { Component, createRef } from "react";
import Box from "@mui/material/Box";

import ReduxStoreConnector from "../../redux-connector/store-connector";
import { connect } from "react-redux";
import { withTheme } from "../../ihs-design-pack/helpers/uilities";

import { DefaultDataGrid } from "../../ihs-design-pack/hoc/mui/data-grids/hoc-data-grids";
import { SimpleBox } from "../../ihs-design-pack/hoc/mui/boxes/hoc-boxes";

class StaticDataGrid extends Component {
    render() {
        // all other props of the MUI Grid (through DefaultDataGrid) must be forwarded
        const { columns, rows, gridId, ...otherProps } = this.props;
        return (
            <>
                <SimpleBox sx={{ height: this.props.height}}>
                    <DefaultDataGrid columns={this.props.columns} rows={this.props.rows}  gridId={this.props.gridId} {...otherProps}/>
                </SimpleBox>
            </>
       );
    }
}

const reduxConnector = new ReduxStoreConnector(withTheme(StaticDataGrid));

export default connect(
    reduxConnector.allProps,
    reduxConnector.allDispatch
)(withTheme(StaticDataGrid));