import React, { useCallback } from "react";
import IHSBroadcast from "./business/ihs-broadcast";
import { useSnackbar } from "notistack";
import ButtonGroup from "@mui/material/ButtonGroup";
import { ihsMUI } from "../ihs-design-pack/ihs-design-pack";

import "./styles/components/IHSMessage.scss";

const IHSMessage = ({ data }) => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const showSnack = useCallback((snackDetails) => {
    if (!snackDetails) return;
    const action = (key) => (

      // using High Order Components (custom buttons in this case; customisation is related to props that are not in the default list of props and to methods that are custom)
      
      // show a support link if the message is of error type
      <ButtonGroup {...ihsMUI.defaultProps.btnGroupSmall}>
        { snackDetails.type === "error" && (
          <ihsMUI.hocs.ButtonLinkSmallBlack
            link={snackDetails.supportLink}
            label="Support"
          />
        )}

        // show a support link if the message is of warning type
        { snackDetails.type === "warning" && (
          <ihsMUI.hocs.ButtonLinkSmallBlack
            link={snackDetails.supportLink}
            label="Support"
          />
        )}

        {snackDetails.hasDoc && (
          <ihsMUI.hocs.ButtonLinkSmallGreen
            link={snackDetails.docLink}
            label="Docs"
          />
        )}

        <ihsMUI.hocs.ButtonSmallBlue
          label="Dismiss"
          onClick={() => closeSnackbar(key)}
        />
      </ButtonGroup>
    );

    enqueueSnackbar(snackDetails.snackMessage, {
      ...snackDetails.snackConf,
      action,
    });
  }, [enqueueSnackbar, closeSnackbar]);

  const forSnack = new IHSBroadcast(data).forSnack;

  React.useEffect(() => {
    showSnack(forSnack);
  }, [forSnack, showSnack]);

  return null;
};

export default IHSMessage;