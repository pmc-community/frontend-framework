import { Component } from "react";
import ReduxStoreConnector from "../../redux-connector/store-connector";
import { connect } from "react-redux";

import testData from '../../data/test.data.json';
import StaticDataGrid from '../elements/StaticDataGrid';
import { convertTimestampToString } from '../../helpers/utilities';

import { BoldText, BlueBodyText, NormalText } from "../../ihs-design-pack/hoc/mui/typographies/hoc-typographies";
import { SimpleBox, SimpleFlexBox, SimpleFlexBoxContentCenter } from "../../ihs-design-pack/hoc/mui/boxes/hoc-boxes";
import{ SmallKillButton, SmallStopButton } from "../../ihs-design-pack/hoc/mui/buttons/hoc-buttons";

import { terminateWorker } from '../../workers/my-worker';

class WebWorkers extends Component {

  constructor(props) {
    super(props);
    this.gridId = `${import.meta.env.VITE_APP_NAME}-Admin-Apps-AppWorkersInstances`;

    // cache for the memoized row computation
    this._rowsCache = { args: null, result: null };
  }

  uptimeCache = new Map();
  stopTimeCache = new Map();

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
      field: 'workerInstanceId',
      headerName: 'Instance ID',
      width: 200,
      editable: false,
    },
    {
      field: 'workerApp',
      headerName: 'App',
      width: 200,
      editable: false,
    },
    {
      field: 'workerPath',
      headerName: 'Path',
      width: 200,
      editable: false,
    },
    {
      field: 'workerClass',
      headerName: 'Class',
      width: 200,
      editable: false,
    },
    {
      field: 'started',
      headerName: 'Started',
      width: 200,
      editable: false,
      type: "dateTime",
      // Used for sorting/filtering
      valueGetter: (value) => value ? new Date(value) : null,

      // Used only for display
      valueFormatter: (value) => {
        if (!value) return "";
        return convertTimestampToString(value);
      }
    },
    {
      field: "uptime",
      headerName: "Uptime",
      width: 120,
      sortable: true,

      valueGetter: (value, row) => {
          const key = row.workerInstanceId;
          const exists = window.__IHS_WORKERS__.some(
              w => w.workerInstanceId === key
          );

          if (exists) {
              const uptime = Math.floor((Date.now() - row.started) / 10000) * 10000;
              this.uptimeCache.set(key, uptime);
              return uptime;
          }

          return this.uptimeCache.get(key) ?? 0;
      },

      valueFormatter: (value) => {
          if (value == null) return "";

          const totalSeconds = Math.floor(value / 1000);

          const hours = Math.floor(totalSeconds / 3600);
          const minutes = Math.floor((totalSeconds % 3600) / 60);
          const seconds = totalSeconds % 60;

          const pad = (n) => String(n).padStart(2, "0");

          return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
      }
    },
    {
      field: 'workerControl',
      headerName: 'Kill/Stop',
      description: 'This column has a value getter and is not sortable.',
      sortable: false,
      width: 160,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        return this.workerKill(params)
      }
    },
  ];

  shouldComponentUpdate(nextProps) {
    return (
      nextProps.workerFilter !== this.props.workerFilter ||
      nextProps.isSingleStoreApp !== this.props.isSingleStoreApp
    );
  }
  
  workers = (window.__IHS_WORKERS__ || []).map((worker, index) => ({
    id: index+1,
    workerId: worker.workerId,
    workerInstanceId: worker.workerInstanceId,
    workerApp: worker.app,
    workerPath: worker.workerPath,
    workerClass: worker.workerClass?.name,
    started: worker.workerClass?.timestamp,
  }));

  workerKill = (params) => {

    const workerInstanceId = params.row.workerInstanceId;

    if (this.props.isSingleStoreApp) {
        return <div>instance not found</div>;
    }

    const worker = window.__IHS_WORKERS__.find(
        w => w.workerInstanceId === workerInstanceId
    );

    // Worker already terminated
    if (!worker) {
        if (!this.stopTimeCache.has(workerInstanceId)) {
            this.stopTimeCache.set(
                workerInstanceId,
                convertTimestampToString(new Date())
            );
        }

        return (
          <div>
              {this.stopTimeCache.get(workerInstanceId)}
          </div>
        );
    }

    // Worker still running
    return (
        <>
            <SmallKillButton
                title="Force terminate worker"
                size="small"
                onClick={() => terminateWorker(worker)}
            />
            <SmallStopButton
                title="Send abort message for controlled worker stop"
                size="small"
                onClick={() => terminateWorker(worker, "gentle")}
            />
        </>
    );
  };

  // simple manual memoization keyed on isSingleStoreApp + workerFilter
  getRows = (isSingleStoreApp, workerFilter) => {
    const cache = this._rowsCache;
    if (
      cache.args &&
      cache.args[0] === isSingleStoreApp &&
      cache.args[1] === workerFilter
    ) {
      return cache.result;
    }

    const source = isSingleStoreApp ? testData.appWorkersInstances : this.workers;

    const result = (workerFilter === "allWorkers" || !workerFilter)
      ? source
      : source.filter(w => w.workerId === workerFilter);

    this._rowsCache = { args: [isSingleStoreApp, workerFilter], result };
    return result;
  };

  render() {
    const rows = this.getRows(this.props.isSingleStoreApp, this.props.workerFilter);

    return (
      <>
        {rows.length > 0
          ? this.props.workerFilter === "allWorkers"
              ? <StaticDataGrid columns={this.columns} rows={rows} gridId={this.gridId} height={800}/>
              : <StaticDataGrid columns={this.columns} rows={rows} gridId={this.gridId} height={400}/>
          : this.props.workerFilter === "allWorkers"
            ? <SimpleFlexBoxContentCenter>
                <BlueBodyText>no active instances found </BlueBodyText>
              </SimpleFlexBoxContentCenter>
            : this.props.workerFilter && this.props.workerFilter !== ''
              ? <SimpleFlexBoxContentCenter>
                  <BlueBodyText>no active instances found for {this.props.workerFilter}</BlueBodyText>
                </SimpleFlexBoxContentCenter>
              : <SimpleFlexBoxContentCenter>
                  <BlueBodyText>select a worker to see its active instances (if any)</BlueBodyText>
                </SimpleFlexBoxContentCenter>
        }
      </>
    );
  }
}

const reduxConnector = new ReduxStoreConnector(WebWorkers);
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(WebWorkers);