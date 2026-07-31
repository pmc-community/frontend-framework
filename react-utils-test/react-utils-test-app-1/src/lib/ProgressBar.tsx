import React from 'react';
import ReduxConnector from "../helpers/redux-connector";
import { legacy_connect as connect } from "react-redux";

// see comments below about sending data from workers in components
// using a message queue
//import { messageBus } from '../helpers/utilities';

type Props = any;
type State = {};

class ProgressBar extends React.Component<Props, State> {

    static displayName = 'ProgressBar';

    private barRef = React.createRef<HTMLDivElement>();
    private labelRef = React.createRef<HTMLSpanElement>();

    constructor(props: Props) {
        super(props);
    }

    /* messageBus - NOT USED HERE

    //handle workers results when these are sent back to the component
    // using the messageBus. 
    // see react-utils-test-app-1\src\helpers\state-change-hooks.ts, function ruApp1Root_ihsRUApp1Workers_workersResults

    state = {
        show: false,
        results: {
            w1:0,
            w2:0
        },
    };

    componentDidMount() {
        messageBus.on("workerResults", this.handleWorkerResults);
    }

    componentWillUnmount() {
        messageBus.off("workerResults", this.handleWorkerResults);
    }

    handleWorkerResults = (results: any) => {
        
        this.setState({ show: true, results });
        //console.log(this.state);
    };
    */

    getProgressFrom(props: Props) {
        const { workersResults } = props.ruApp1Root.ihsRUApp1Workers;
        const workerEntry = workersResults.find((w: any) => w.name === this.props.worker);
        let value = workerEntry?.result?.workerResult ?? 0;
        if (value === 101) value = 0;
        return value;
    }

    getPercentageFrom(props: Props) {
        const progress = this.getProgressFrom(props);
        return Math.min(100, Math.max(0, progress));
    }

    // Instead of letting this update trigger a full render, we read the
    // incoming value here, patch the DOM directly, then tell React
    // there's nothing to do. This avoids React re-rendering (and
    // reconciling) the whole component on every one of the ~1000
    // progress messages fired per cycle.
    shouldComponentUpdate(nextProps: Props) {
        const pct = this.getPercentageFrom(nextProps);
        const rounded = Math.round(pct);

        if (this.barRef.current) {
            this.barRef.current.style.width = `${pct}%`;
        }
        if (this.labelRef.current) {
            this.labelRef.current.textContent = `${rounded}%`;
            this.labelRef.current.parentElement?.setAttribute('aria-valuenow', String(rounded));
        }

        return false; // never let React re-render this component from props changes
    }

    render() {
        // only runs once, on mount
        const pct = this.getPercentageFrom(this.props);
        return (
            <div style={{ width: '100%' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                    fontSize: 13,
                    color: '#4B5563'
                }}>
                    {this.props.showPct && (
                        <span ref={this.labelRef}>{Math.round(pct)}%</span>
                    )}
                </div>
                <div
                    role="progressbar"
                    aria-valuenow={Math.round(pct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{
                        width: '100%',
                        height: 8,
                        borderRadius: 999,
                        backgroundColor: '#E5E7EB',
                        overflow: 'hidden'
                    }}>
                    <div
                        ref={this.barRef}
                        style={{
                            width: `${pct}%`,
                            height: '100%',
                            borderRadius: 999,
                            backgroundColor: '#4F46E5',
                            transition: 'width 0.2s ease'
                        }}
                    />
                </div>
            </div>
        );
    }
}

export default ProgressBar;

const reduxConnector = new ReduxConnector(ProgressBar);

const connectorInstance = reduxConnector.connector
    ? new reduxConnector.connector(ProgressBar)
    : null;

export const ReduxConnectedProgressBar = connect(connectorInstance.allProps, connectorInstance.allDispatch)(ProgressBar);