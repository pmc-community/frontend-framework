import { Component } from "react";
import ReduxStoreConnector from '../../../../redux-connector/store-connector';
import { connect } from "react-redux";
import testData from '../../../../data/test.data.json';

import StaticDataGrid from '../../../elements/StaticDataGrid';

import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import IconButton from "@mui/material/IconButton";

import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';

class AppComponents extends Component {

    constructor(props) {
        super(props);

        // cannot use a random id because persistence will break
        // so, duplicate instances of the grid will share persistence (a presistent setting applies to all instances)
        this.gridId = `${import.meta.env.VITE_APP_NAME}-Admin-Apps-AppComponents`; 

        const initialRows = !this.props.isSingleStoreApp
            ? this.props.app.components.map((item, index) => ({
                id: index + 1,
                ...item,
            }))
            : testData.appComponents;

        // rows now live in state, with a `visible` field baked into each row.
        // We don't know real DOM visibility until mount, so default to true
        // and correct it in componentDidMount.
        this.state = {
            rows: initialRows.map((row) => ({
                ...row,
                visible: true,
                marked: false,
            })),
        };    
    }

    // componentDidMount is executed for both HOC and the component based on HOC
    // so the next one is not replaced by the compoenentDidMount in the component
    componentDidMount() {
        this.setState((prevState) => ({
            rows: prevState.rows.map((row) => {
                const element = document.getElementById(row.rootDiv);

                const visible = element
                    ? getComputedStyle(element).display !== "none"
                    : true;

                const marked = element
                    ? getComputedStyle(element).borderStyle !== "none" &&
                    getComputedStyle(element).borderWidth !== "0px"
                    : false;

                return {
                    ...row,
                    visible,
                    marked,
                };
            }),
        }));
    }

    toggleVisibility = (row) => {
        const element = document.getElementById(row.rootDiv);
        const nextVisible = !row.visible;

        if (element) {
            element.style.display = nextVisible ? "" : "none";
        }

        // Build a brand-new rows array/objects so the grid sees a real data change
        // and re-renders that cell synchronously on click.
        this.setState((prevState) => ({
            rows: prevState.rows.map((r) =>
                r.id === row.id ? { ...r, visible: nextVisible } : r
            ),
        }));
    };

    toggleMarker = (row) => {
        const element = document.getElementById(row.rootDiv);
        const nextMarked = !row.marked;

        if (element) {
            if (nextMarked) {
                element.style.border = "2px dotted red";
                element.style.borderRadius = "5px";
            } else {
                element.style.border = "";
                element.style.borderRadius = "";
            }
        }

        this.setState((prevState) => ({
            rows: prevState.rows.map((r) =>
                r.id === row.id
                    ? { ...r, marked: nextMarked }
                    : r
            ),
        }));
    };

    componentShowHide = (params) => {
        const element = document.getElementById(params.row.rootDiv);

        if (!element) {
            return <div>not on page</div>;
        }

        const { visible } = params.row;

        return (
            <IconButton
                size="small"
                onClick={() => this.toggleVisibility(params.row)}
            >
                {visible  
                    ? <VisibilityOffIcon /> 
                    : <VisibilityIcon />
                }
            </IconButton>
        );
    };

    componentMarkUnmark = (params) => {
        const element = document.getElementById(params.row.rootDiv);

        if (!element) {
            return <div>not on page</div>;
        }

        return (
            <IconButton
                size="small"
                onClick={() => this.toggleMarker(params.row)}
            >
                {params.row.marked
                    ? <BookmarkBorderIcon />
                    : <BookmarkIcon  />
                }
            </IconButton>
        );
    };

    columns = [
        { 
            field: 'id',
            headerName: 'ID',
            align: "center",
            headerAlign: "center",
            width: 90
        },
        {
            field: 'name',
            headerName: 'Name',
            width: 200,
            editable: false,
        },
        {
            field: 'rootDiv',
            headerName: 'Root DIV',
            width: 200,
            editable: false,
        },
        {
            field: 'compControl',
            headerName: 'Show/Hide',
            description: 'This column has a value getter and is not sortable.',
            sortable: false,
            width: 160,
            align: "center",
            headerAlign: "center",
            renderCell: (params) => this.componentShowHide(params),
        },
        {
            field: 'compMark',
            headerName: 'Mark/Unmark',
            description: 'This column has a value getter and is not sortable.',
            sortable: false,
            width: 160,
            align: "center",
            headerAlign: "center",
            renderCell: (params) => this.componentMarkUnmark(params),
        },
    ];

    render() {
        return (
            <>
                {this.state.rows.length > 0
                    ? <StaticDataGrid height={400} columns={this.columns} rows={this.state.rows} gridId={this.gridId}/>
                    : null
                }
            </>
        );
    }
}

const reduxConnector = new ReduxStoreConnector(AppComponents);
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(AppComponents);