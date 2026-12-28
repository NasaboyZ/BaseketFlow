Feature: Complete delivery from one warehouse
  Scenario Outline: An expected inbound must cover the safety floor first
    Given a site has 2 physical units, 1 reserved unit and 3 safety units
    And <inbound> units are expected before picking
    When a customer requests <requested> units for that site
    Then the decision is <decision>

    Examples:
      | inbound | requested | decision           |
      | 0       | 1         | INSUFFICIENT_STOCK |
      | 4       | 3         | INSUFFICIENT_STOCK |
      | 4       | 2         | FORECAST           |
