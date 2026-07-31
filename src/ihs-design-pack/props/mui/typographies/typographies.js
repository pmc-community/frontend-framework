import { indigo } from '@mui/material/colors';

export const defaultLink = { 
    color: "#FFFFFF", 
    target: "_blank", 
    rel: "noopener noreferrer",
    style: {
        textDecoration: "none",
        textTransform: "capitalize"
    }
}

export const drawerTitleProps = {
    variant: 'h5'
}

export const drawerSubtitleProps = {
    variant: 'h6',
    gutterBottom: true
}

export const subTitleProps = {
    variant: 'h6',
    gutterBottom: true,
    component:'div',
    sx: {
        fontWeight: 600
    }
}

export const boldTextProps = {
    component:'div',
    sx: {
        fontWeight: 600
    }
}

export const blueTextProps = {
    component: 'div', 
    sx: {
        color: indigo[500]
    }
}