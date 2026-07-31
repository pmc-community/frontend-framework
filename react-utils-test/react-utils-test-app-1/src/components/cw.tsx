import React from "react";
import ReduxConnector from "../helpers/redux-connector";
import { legacy_connect as connect } from "react-redux";

import { getDeviceTypeAndOrientation, formatTimestamp } from "../helpers/utilities";

import { CTest1 } from '../lib/worker-test';
import { ReduxConnectedProgressBar } from '../lib/ProgressBar';
import  WorkerInstances from '../lib/WorkerInstances';

type Props = any;
type State = any;

class CWorkerTestComponent extends React.Component<Props, State> {

  static displayName = 'CWorkerTestComponent'; //MANDATORY, TO PRESERVE THE COMPONENT NAME DURING MINIFICATION
  selectedWorker: any = null;

  constructor(props: Props) {
    super(props);
  }

  startWorker = async (workerId: any) => {
    const workerEnabled = import.meta.env.VITE_WORKERS_ENABLED === 'true' ? true : false;

    if (workerEnabled) {
      const worker = new this.props.store.workerUtilities.MyWorker(
        new(this.props.store.storeUtilities.connectClassToRedux(CTest1, this.props.store))(this.props.store),
        `${workerId}.js`, 
        import.meta.env.VITE_APP_NAME,
        'module'
      );
      await worker.ready;
      this.setState({});
    }
  };

  stopWorker = (workerId: any, stopType?: string) => {
    if (workerId) {

      let workers: any[] = [];
      workers = ((window as any).__IHS_WORKERS__ as Array<{ workerId: string; [key: string]: any }> || [])
      .filter(w => w.workerId === `${workerId}.js`);

      if (workers.length > 0 )  {
        this.props.store.workerUtilities.terminateWorker(workers[0], stopType);
        this.setState({});
      }
    }
  };

  sendDataToWorker = () => {
      if (this.selectedWorker) {
        this.props.store.workerUtilities.sendDataToWorker(this.selectedWorker, `new data for ${this.selectedWorker.workerId}`);
        this.selectedWorker = null;
      }
  };

  getNoOfInstances = (workerId: any) => {
     let workers: any[] = [];
    workers = ((window as any).__IHS_WORKERS__ as Array<{ workerId: string; [key: string]: any }> || [])
    .filter(w => w.workerId === `${workerId}.js`);

    return workers.length ?? 0;
  }

  handleWorkerSelected = (w: any) => {
    this.selectedWorker = w;
  };

  renderWorkerInstances = (workerId: string) => {

    let workers: any[] = [];
    workers = ((window as any).__IHS_WORKERS__ as Array<{ workerId: string; [key: string]: any }> || [])
    .filter(w => w.workerId === `${workerId}.js`);

    return (
        <WorkerInstances
            items={workers}
            getText={w => (
                <>
                    🔸
                    <span style={{ fontSize: '13px', color: '#0d6efd' }}>
                        {formatTimestamp(w.workerClass.timestamp)}
                    </span>
                    <span style={{ fontSize: '13px'}}>
                      {`: ${w.workerInstanceId}`}
                    </span>
                </>
            )}
            onSelect={(w) => this.handleWorkerSelected(w)}
        />
    );
  };

  render() {
    
    const { deviceType } = getDeviceTypeAndOrientation();

    const testMessageBtnStyle: React.CSSProperties = { 
      borderRadius: '3px', 
      paddingLeft: '24px',
      paddingRight: '24px',
      paddingTop: '6px',
      paddingBottom: '6px', 
      margin: '2px'
    };

    const sectionStyle: React.CSSProperties = {
      display:  deviceType === 'desktop' ? 'flex' : 'block', 
      alignItems: 'start',
      marginTop: '20px',
      marginBottom: '20px',
    }

    return (
      <div>
        <h5 style={{ textAlign:'left', fontWeight: '700' }}>{import.meta.env.VITE_APP_NAME}: Web workers</h5>
        <p style={{ textAlign: "left" }}>Class component</p>

        <hr />

        <div style={{ textAlign: "left" }}>
          <div style={ sectionStyle }>
            <div style={{ padding: '10px', width:  deviceType === 'desktop' ? '33%' : '100%' }}>
              <div style={{ fontWeight: 600 }}>Worker 1</div>
              
              <button title='Starts a new worker instance' onClick={()=>this.startWorker('worker-1')} style={testMessageBtnStyle}>
                {`Start (${this.getNoOfInstances('worker-1')})`}
              </button>

              <button title='Always stops last started worker instance' onClick={()=>this.stopWorker('worker-1')} style={testMessageBtnStyle}>
                Stop
              </button>

              <button data-worker-data-button title='Send data to selected worker instance' onClick={()=>this.sendDataToWorker()} style={testMessageBtnStyle}>
               Data
              </button>

              <ReduxConnectedProgressBar worker={"worker-1.js"} showPct={false}/>

              {this.renderWorkerInstances('worker-1')}

            </div>

            <div style={{ padding: '10px', width:  deviceType === 'desktop' ? '33%' : '100%' }}>
              <div style={{ fontWeight: 600 }}>Worker 2</div>
              
              <button title='Starts a new worker instance' onClick={()=>this.startWorker('worker-2')} style={testMessageBtnStyle}>
                {`Start (${this.getNoOfInstances('worker-2')})`}
              </button>

              <button title='Always stops last started worker instance' onClick={()=>this.stopWorker('worker-2', 'gentle')} style={testMessageBtnStyle}>
                Stop
              </button>

              <button data-worker-data-button title='Send data to selected worker instance' onClick={()=>this.sendDataToWorker()} style={testMessageBtnStyle}>
                Data
              </button>

              <ReduxConnectedProgressBar worker={"worker-2.js"} showPct={false}/>              

              {this.renderWorkerInstances('worker-2')}

            </div>

            <div style={{ padding: '10px', width:  deviceType === 'desktop' ? '34%' : '100%'  }}>
              <div style={{ fontWeight: 600 }}>Worker 3</div>
              
              <button title='Starts a new worker instance' onClick={()=>this.startWorker('worker-3')} style={testMessageBtnStyle}>
                {`Start (${this.getNoOfInstances('worker-3')})`}
              </button>

              <button title='Always stops last started worker instance' onClick={()=>this.stopWorker('worker-3')} style={testMessageBtnStyle}>
                Stop
              </button>
              
              <button data-worker-data-button title='Send data to selected worker instance' onClick={()=>this.sendDataToWorker()} style={testMessageBtnStyle}>
                Data
              </button>

              <ReduxConnectedProgressBar worker={"worker-3.js"} showPct={false}/>

              {this.renderWorkerInstances('worker-3')}

            </div>

          </div>
        </div>
      </div>
    );
  }
}

// exports regular component
export default CWorkerTestComponent;

// exports redux connected component
const reduxConnector = new ReduxConnector(CWorkerTestComponent);

if (!reduxConnector.connector) {
    console.error(
        "[ReduxConnector] connector is undefined. " +
        "Ensure the store host is mounted and dispatching " +
        `'${import.meta.env.VITE_LISTEN_TO_GET_STORE_CONNECTOR}' ` +
        "synchronously in response to " +
        `'${import.meta.env.VITE_ASK_FOR_STORE_CONNECTOR}'.`
    );
}

// comment the code and un-comment the next sequence to export components not connected to redux

// code for redux connected components
const connectorInstance = reduxConnector.connector
    ? new reduxConnector.connector(CWorkerTestComponent)
    : null;

export const CWorkerTestComponent_KEY = {
    component: connectorInstance
        ? connect(connectorInstance.allProps, connectorInstance.allDispatch)(CWorkerTestComponent)
        : CWorkerTestComponent,
    target: import.meta.env.VITE_CW_TARGET,
};

// code for not connected to redux
/*
export const C1_KEY = {
    component: C1,
    target: import.meta.env.VITE_C1_TARGET,
};
*/
