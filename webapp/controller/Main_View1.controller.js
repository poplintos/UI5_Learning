sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/ui/comp/smartvariants/PersonalizableInfo"
], function (Controller, Filter, FilterOperator, Fragment, PersonalizableInfo) {
    "use strict";

    return Controller.extend("zhs.hr.pause.controller.Main_View1", {

        onInit: function () {
            var oSmartVariantManagement = this.byId("svm");
            var oFilterBar = this.byId("filterbar");

            if (oSmartVariantManagement && oFilterBar) {
                // 1. Establish the management connection packet
                var oPersonalizableInfo = new PersonalizableInfo({
                    type: "filterBar",
                    keyName: "persistencyKey",
                    control: oFilterBar // Attach it safely here
                });

                oSmartVariantManagement.addPersonalizableControl(oPersonalizableInfo);

                // 2. Standard FilterBars MUST have variant tracking hooks registered
                oFilterBar.registerFetchData(this._onVariantFetchData.bind(this));
                oFilterBar.registerApplyData(this._onVariantApplyData.bind(this));

                // 3. Initialize the layout engine state safely
                oSmartVariantManagement.initialise(function () {
                    // Triggers once variant subsystem is online
                }, oSmartVariantManagement);
            }
        },

        onPress: function (oEvent) {
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext();
            var oSelectedRecord = oContext.getObject();

            var oSelectionModel = this.getOwnerComponent().getModel("SelectedEmplPause");
            if (!oSelectionModel) {
                oSelectionModel = new sap.ui.model.json.JSONModel();
                this.getOwnerComponent().setModel(oSelectionModel, "SelectedEmplPause");
            }
            oSelectionModel.setData(oSelectedRecord);
            this.getOwnerComponent().getRouter().navTo("DetailView");
        },

        // --- MANDATORY VARIANT ENGINE HOOKS ---

        // This runs when a user clicks 'Save Variant'
        _onVariantFetchData: function () {
            var oInput = this.byId("employeeInput");
            return {
                employeeKeys: oInput ? (oInput.data("selectedKeys") || []) : [],
                employeeValue: oInput ? oInput.getValue() : ""
            };
        },

        // This runs when a user selects a variant from your dropdown
        _onVariantApplyData: function (oVariantContent) {
            var oInput = this.byId("employeeInput");
            if (oInput && oVariantContent) {
                oInput.data("selectedKeys", oVariantContent.employeeKeys || []);
                oInput.setValue(oVariantContent.employeeValue || "");
            }
        },

        // --- SEARCH ACTIONS ---
        onSearchGo: function (oEvent) {
            var oEmployeeInput = this.byId("employeeInput");

            // 1. Gather keys from Value Help selections AND raw text typed manually
            var aSelectedEmployees = oEmployeeInput.data("selectedKeys") || [];
            var sManualValue = oEmployeeInput.getValue() || "";

            var aTableFilters = [];
            var aEmployeeFilters = [];

            // 2. If the user typed something manually, parse it
            if (sManualValue.trim() !== "" && aSelectedEmployees.length === 0) {
                // Splitting by comma lets users type a single ID (e.g., "3061") 
                // or a comma-separated list (e.g., "3061, 4022, 5011")
                aSelectedEmployees = sManualValue.split(",").map(function (sKey) {
                    return sKey.trim();
                });
            }

            // 3. Build the OData filters array as usual
            aSelectedEmployees.forEach(function (sKey) {
                if (sKey) { // Ensure no empty strings get pushed
                    aEmployeeFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sKey));
                }
            });

            if (aEmployeeFilters.length > 0) {
                aTableFilters.push(new sap.ui.model.Filter({ filters: aEmployeeFilters, and: false }));
            }

            // 4. Rebind or filter your main table
            var oTable = this.byId("table");
            var oBinding = oTable.getBinding("items");

            if (oBinding) {
                oBinding.filter(aTableFilters);
            }
        },


        // --- VALUE HELP ACTIONS ---
        onEmployeeValueHelpRequest: function (oEvent) {
            var oView = this.getView();
            if (!this._pEmployeeDialog) {
                this._pEmployeeDialog = Fragment.load({
                    id: oView.getId(),
                    name: "zhs.hr.pause.view.EmployeeValueHelp",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            this._pEmployeeDialog.then(function (oDialog) {
                oDialog.open();
            });
        },

        onValueHelpSearch: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var aFilters = [];

            // Only build and apply the filter if the user actually typed something
            if (sValue && sValue.trim() !== "") {
                var oFilter = new Filter({
                    filters: [
                        new Filter("Pernr", FilterOperator.Contains, sValue),
                        new Filter("Sname", FilterOperator.Contains, sValue)
                    ],
                    and: false
                });
                aFilters.push(oFilter);
            }

            // If sValue is empty, aFilters is [], which completely clears the backend filter payload
            oEvent.getSource().getBinding("items").filter(aFilters);
        },


        onValueHelpConfirm: function (oEvent) {
            var aSelectedContexts = oEvent.getParameter("selectedContexts");
            var oInput = this.byId("employeeInput");

            if (aSelectedContexts && aSelectedContexts.length > 0) {
                var aKeys = aSelectedContexts.map(function (oContext) {
                    return oContext.getObject().Pernr;
                });
                oInput.setValue(aKeys.join(", "));
                oInput.data("selectedKeys", aKeys);

                // Set variant state to dirty (shows modified asterisk next to variant text)
                var oSVM = this.byId("svm");
                if (oSVM) { oSVM.currentVariantSetModified(true); }
            } else {
                oInput.setValue("");
                oInput.data("selectedKeys", []);
            }
        }
    });
});
