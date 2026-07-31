import { Component } from "react";
import ReduxStoreConnector from '../../../redux-connector/store-connector';
import { connect } from "react-redux";

import { CardLightGreyBackground } from "../../../ihs-design-pack/hoc/mui/cards/cards";
import CardContent from '@mui/material/CardContent';

import { SimpleFlexBox, SimpleBox } from "../../../ihs-design-pack/hoc/mui/boxes/hoc-boxes";
import { BoldText, BlueBodyText, NormalText } from "../../../ihs-design-pack/hoc/mui/typographies/hoc-typographies";

import {
    ResponsiveGridContainer,
    ResponsiveGrid2Cols, 
    ResponsiveGrid4Cols,
    ResponsiveGrid6Cols,
    ResponsiveGrid8Cols
} from "../../../ihs-design-pack/hoc/mui/grids/hoc-grids";

import AppComponents from "./l3-subco/AppComponents";
import AppWorkers from "./l3-subco/AppWorkers";
import WebWorkers from "../WebWorkers";

class Application extends Component {
  
    constructor(props) {
        super(props);

        this.state = {
            selectedWorkerId: null,
        };
    }

    handleWorkerSelected = (workerId) => {
       this.setState({
            selectedWorkerId: workerId,
        });
    };

    componentDidUpdate(prevProps, prevState) {
        if (prevState.selectedWorkerId !== this.state.selectedWorkerId) {
            // doing nothing, only ensuring that each change of the selectedWorkerId is captured
            //console.log("Selected:", this.state.selectedWorkerId);
        }
    }

    appMeta = (app) => {
        return (
            <>  
                <SimpleBox>
                    <SimpleFlexBox>
                        <BoldText sx={{mr: 1}}>Name:</BoldText>
                        <BlueBodyText>{app.name}</BlueBodyText>
                    </SimpleFlexBox>

                    <SimpleFlexBox>
                        <BoldText sx={{mr: 1}}>Type:</BoldText>
                        <BlueBodyText>{app.type}</BlueBodyText>
                    </SimpleFlexBox>
                </SimpleBox>
            </>
        );
    }

    render() {
        return (
            <>  
                <CardLightGreyBackground sx={{my:2}}>
                    <CardContent>
                        {this.appMeta(this.props.app)}

                        <ResponsiveGridContainer sx={{my: 3}} id={`appDetails-${this.props.app.name}`}>
                            <ResponsiveGrid4Cols>
                                <BoldText sx={{mb: 1}}>Components on page:</BoldText>
                                
                                {this.props.isSingleStoreApp
                                    ? <AppComponents app={this.props.app} isSingleStoreApp = {this.props.isSingleStoreApp}/>
                                    : this.props.app.components.length > 0
                                        ? <AppComponents app={this.props.app} isSingleStoreApp = {this.props.isSingleStoreApp}/>
                                        : <NormalText>no registered components found for app {this.props.app.name}</NormalText>
                                }
                                
                            </ResponsiveGrid4Cols>

                            <ResponsiveGrid2Cols>
                                <BoldText sx={{mb: 1}}>Workers:</BoldText>

                                {this.props.isSingleStoreApp
                                    ? <AppWorkers app={this.props.app} isSingleStoreApp = {this.props.isSingleStoreApp} onWorkerSelected={this.handleWorkerSelected}/>
                                    : this.props.app.workers.length > 0 
                                        ? <AppWorkers app={this.props.app} isSingleStoreApp = {this.props.isSingleStoreApp} onWorkerSelected={this.handleWorkerSelected}/>
                                        : <NormalText>no registered workers found for app {this.props.app.name}</NormalText>
                                }

                            </ResponsiveGrid2Cols>

                             <ResponsiveGrid6Cols>
                                <BoldText sx={{mb: 1}}>Workers Instances:</BoldText>

                                {this.props.isSingleStoreApp
                                    ? <WebWorkers workerFilter={this.state.selectedWorkerId} isSingleStoreApp = {this.props.isSingleStoreApp}/>
                                    : this.props.app.workers.length > 0 
                                        ? <WebWorkers workerFilter={this.state.selectedWorkerId} isSingleStoreApp = {this.props.isSingleStoreApp}/>
                                        : <NormalText>no registered workers found for app {this.props.app.name}</NormalText>
                                }

                            </ResponsiveGrid6Cols>
                            
                        </ResponsiveGridContainer>

                    </CardContent>
                </CardLightGreyBackground>
            </>
        );
    }
}

const reduxConnector = new ReduxStoreConnector(Application);
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(Application);