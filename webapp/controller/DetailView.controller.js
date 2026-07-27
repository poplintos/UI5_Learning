sap.ui.define([
    "sap/ui/core/mvc/Controller",
],
    function (Controller) {
        "use strict";

        return Controller.extend("zhs.hr.pause.controller.DetailView", {

            onInit: function () {
                debugger;
                var oSelectionModel = this.getOwnerComponent().getModel("SelectedEmplPause");
                // bind view directly, or read specific fields:
                this.getView().setModel(oSelectionModel, "SelectedEmplPause");
            },

        });
    });

