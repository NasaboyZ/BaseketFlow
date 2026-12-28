package ch.basketflow.fulfillment.domain;

import org.junit.platform.suite.api.*;

@Suite
@IncludeEngines("cucumber")
@SelectClasspathResource("features")
@ConfigurationParameter(key = "cucumber.glue", value = "ch.basketflow.fulfillment.domain")
class AvailabilityScenariosTest {}
