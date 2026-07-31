import React, { Component } from "react";
import ReduxStoreConnector from "../redux-connector/store-connector";
import { connect } from "react-redux";

import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";

import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import PersonIcon from '@mui/icons-material/Person';

import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import AppsIcon from "@mui/icons-material/Apps";
import MemoryIcon from "@mui/icons-material/Memory";

import Applications from "./l1-subco/Applications";
import WebWorkers from "./l1-subco/WebWorkers";
import Consumer from "./l1-subco/Consumer";

import { withTheme } from "../ihs-design-pack/helpers/uilities";
import { styled } from "@mui/material/styles";

const drawerWidth = 240;

const openedMixin = (theme) => ({
    width: drawerWidth,
    transition: theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: "hidden",
});

const closedMixin = (theme) => ({
    transition: theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: "hidden",
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up("sm")]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

const DrawerHeader = styled("div")(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== "open",
})(({ theme }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(["width", "margin"], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    variants: [
        {
            props: ({ open }) => open,
            style: {
                marginLeft: drawerWidth,
                width: `calc(100% - ${drawerWidth}px)`,
                transition: theme.transitions.create(["width", "margin"], {
                    easing: theme.transitions.easing.sharp,
                    duration: theme.transitions.duration.enteringScreen,
                }),
            },
        },
    ],
}));

const Drawer = styled(MuiDrawer, {
    shouldForwardProp: (prop) => prop !== "open",
})(({ theme }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: "nowrap",
    boxSizing: "border-box",
    variants: [
        {
            props: ({ open }) => open,
            style: {
                ...openedMixin(theme),
                "& .MuiDrawer-paper": openedMixin(theme),
            },
        },
        {
            props: ({ open }) => !open,
            style: {
                ...closedMixin(theme),
                "& .MuiDrawer-paper": closedMixin(theme),
            },
        },
    ],
}));

const menuItems = [
    {
        text: "Consumer",
        icon: <PersonIcon />,
        id: "consumer",
    },
    {
        text: "Applications",
        icon: <AppsIcon />,
        id: "applications",
    },
    {
        text: "Web workers",
        icon: <MemoryIcon />,
        id: "web-workers",
    },
];

class AdminInnerDrawer extends Component {
    
    isSingleStoreApp = this.props.ihsWAFCommon.apps.length === 1 && this.props.ihsWAFCommon.apps[0].name === import.meta.env.VITE_APP_NAME
      ? true
      : false;
      
    state = {
        open: false,
        selected: "consumer",
    };


    handleMenuClick = (selected) => {
        this.setState({ selected });
    };

    handleDrawerOpen = () => {
        this.setState({ open: true });
    };

    handleDrawerClose = () => {
        this.setState({ open: false });
    };

    renderList() {
        const { open, selected } = this.state;

        return (
            <List>
                {menuItems.map((item) => (
                    <ListItem
                        key={item.id}
                        disablePadding
                        sx={{ display: "block" }}
                    >
                        <ListItemButton
                            selected={selected === item.id}
                            onClick={() =>
                                this.handleMenuClick(item.id)
                            }
                            sx={{
                                minHeight: 48,
                                px: 2.5,
                                justifyContent: open
                                    ? "initial"
                                    : "center",

                                "&.Mui-selected": {
                                    bgcolor: "action.selected",
                                },

                                "&.Mui-selected:hover": {
                                    bgcolor: "action.selected",
                                },
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: 0,
                                    justifyContent: "center",
                                    mr: open ? 3 : "auto",
                                }}
                            >
                                {item.icon}
                            </ListItemIcon>

                            <ListItemText
                                primary={item.text}
                                sx={{
                                    opacity: open ? 1 : 0,
                                }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        );
    }

    render() {
        const { theme } = this.props;
        const { open, selected } = this.state;
        
        return (
            <Box sx={{ display: "flex" }} >

                <AppBar position="fixed" open={open}>
                    <Toolbar>
                        <IconButton
                            color="inherit"
                            edge="start"
                            onClick={this.handleDrawerOpen}
                            sx={{
                                marginRight: 5,
                                display: open ? "none" : "inline-flex",
                            }}
                        >
                            <MenuIcon />
                        </IconButton>

                        {(this.props.ihsAppCommon.ihs_settings.consumer.device.deviceType !=='mobile' || !open) && (
                            <Typography
                                variant="h6"
                                noWrap
                                component="div"
                            >
                                Framework Admin
                            </Typography>
                        )}

                    </Toolbar>
                </AppBar>

                <Drawer variant="permanent" open={open}>
                    <DrawerHeader>
                        <IconButton onClick={this.handleDrawerClose}>
                            {theme.direction === "rtl" ? (
                                <ChevronRightIcon />
                            ) : (
                                <ChevronLeftIcon />
                            )}
                        </IconButton>
                    </DrawerHeader>

                    <Divider />

                    {this.renderList()}
                </Drawer>

                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        minWidth: 0,
                        width: {
                            xs: `calc(100% - ${theme.spacing(7)} + 1px)`,
                            sm: `calc(100% - ${theme.spacing(8)} + 1px)`,
                            md: open
                                ? `calc(100% - ${drawerWidth}px)`
                                : `calc(100% - (${theme.spacing(8)} + 1px))`,
                        },
                        overflowX: "hidden",
                        p: { xs: 1, sm: 2, md: 3 },
                    }}
                >
                    {selected === "consumer" && (<Consumer />)}
                    {selected === "applications" && (<Applications />)}
                    {selected === "web-workers" && (<WebWorkers workerFilter={'allWorkers'} isSingleStoreApp = {this.isSingleStoreApp} />)}
                                    
                </Box>
            </Box>
        );
    }
}

//export default withTheme(AdminInnerDrawer);
const reduxConnector = new ReduxStoreConnector(withTheme(AdminInnerDrawer));
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(withTheme(AdminInnerDrawer));