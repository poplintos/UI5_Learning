/*global QUnit*/

sap.ui.define([
	"zhs/hr/pause/controller/Main_View1.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Main_View1 Controller");

	QUnit.test("I should test the Main_View1 controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
