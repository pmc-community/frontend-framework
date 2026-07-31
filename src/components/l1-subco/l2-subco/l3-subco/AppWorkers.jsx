import { Component } from "react";
import ReduxStoreConnector from '../../../../redux-connector/store-connector';
import { connect } from "react-redux";

import testData from '../../../../data/test.data.json';
import StaticDataGrid from '../../../elements/StaticDataGrid';

class AppWorkers extends Component {
  
    constructor(props) {
        super(props);
        this.gridId = `${import.meta.env.VITE_APP_NAME}-Admin-Apps-AppWorkers`; 
    }

    columns = [
        { 
            field: 'id',
            headerName: 'ID',
            align: "center",
            headerAlign: "center",
            width: 90
        },
        {
            field: 'workerId',
            headerName: 'Name',
            width: 200,
            editable: false,
        },
        {
            field: 'instances',
            headerName: 'Instances',
            width: 200,
            editable: false,
        },
    ];

    workerCounts = (window.__IHS_WORKERS__ || []).reduce((acc, worker) => {
        acc[worker.workerId] = (acc[worker.workerId] || 0) + 1;
        return acc;
    }, {});

    rows = !this.props.isSingleStoreApp
        ? this.props.app.workers.map((item, index) => ({
            id: index + 1,
            workerId: item,
            instances: this.workerCounts[item] || 0,
        }))
        : testData.appWorkers;
    
    handleRowClick = (params) => {
        this.props.onWorkerSelected?.(params.row.workerId);
    };

    render() {
        return (
            <>
                {this.rows.length > 0
                    ? <StaticDataGrid 
                        columns={this.columns} 
                        rows={this.rows} 
                        gridId={this.gridId}
                        onRowClick={this.handleRowClick}
                        height={400}
                    />
                    : null
                }
            </>        
        );
    }
}

const reduxConnector = new ReduxStoreConnector(AppWorkers);
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(AppWorkers);