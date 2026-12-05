const DEMO = [
 {
  "question": "Which router tickets are open?",
  "results": {
   "technician": {
    "user": "Tom",
    "answer": null,
    "sources": [
     "sql:tickets#1",
     "doc:manual_x200_reset.txt",
     "doc:manual_firewall_update.txt",
     "doc:manual_ups_battery.txt",
     "sql:equipment#1",
     "sql:equipment#6",
     "memory#1"
    ],
    "user_id": 4,
    "words": [
     "which",
     "router",
     "tickets",
     "open"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "own",
     "doc_tags": [
      "manual"
     ],
     "memory": "own"
    },
    "sql": [
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets WHERE assigned_to = 4",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 7,
    "tokens": 385,
    "records": [
     {
      "source": "sql:tickets#1",
      "text": "tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating",
      "score": 0.5
     },
     {
      "source": "doc:manual_x200_reset.txt",
      "text": "X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.",
      "score": 0.42
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.39
     },
     {
      "source": "doc:manual_ups_battery.txt",
      "text": "UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.",
      "score": 0.32
     },
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.25
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.25
     },
     {
      "source": "memory#1",
      "text": "Tom already tried swapping the power supply on the Acme X200 router.",
      "score": 0.25
     }
    ]
   },
   "supervisor": {
    "user": "Sam",
    "answer": null,
    "sources": [
     "sql:tickets#1",
     "sql:tickets#6",
     "memory#3",
     "doc:policy_sla.txt",
     "doc:manual_x200_reset.txt",
     "doc:manual_firewall_update.txt",
     "sql:tickets#3",
     "sql:tickets#7",
     "sql:equipment#1",
     "sql:equipment#6",
     "memory#1"
    ],
    "user_id": 2,
    "words": [
     "which",
     "router",
     "tickets",
     "open"
    ],
    "rules": {
     "sql": {
      "users": [
       "id",
       "name",
       "role"
      ],
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "manual",
      "policy"
     ],
     "memory": "team"
    },
    "sql": [
     "SELECT id, name, role FROM users",
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 11,
    "tokens": 472,
    "records": [
     {
      "source": "sql:tickets#1",
      "text": "tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating",
      "score": 0.5
     },
     {
      "source": "sql:tickets#6",
      "text": "tickets: id=6, assigned_to=6, status=open, equipment_id=6, notes=Router rebooting randomly, suspect power supply",
      "score": 0.5
     },
     {
      "source": "memory#3",
      "text": "Sam wants Priority-1 router tickets escalated to him directly.",
      "score": 0.5
     },
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.44
     },
     {
      "source": "doc:manual_x200_reset.txt",
      "text": "X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.",
      "score": 0.42
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.39
     },
     {
      "source": "sql:tickets#3",
      "text": "tickets: id=3, assigned_to=5, status=open, equipment_id=3, notes=Firewall firmware overdue for update",
      "score": 0.25
     },
     {
      "source": "sql:tickets#7",
      "text": "tickets: id=7, assigned_to=2, status=closed, equipment_id=1, notes=Reset router and reconfigured WAN",
      "score": 0.25
     },
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.25
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.25
     },
     {
      "source": "memory#1",
      "text": "Tom already tried swapping the power supply on the Acme X200 router.",
      "score": 0.25
     }
    ]
   },
   "planner": {
    "user": "Priya",
    "answer": null,
    "sources": [
     "doc:policy_sla.txt",
     "doc:planning_service_intervals.txt",
     "sql:tickets#1",
     "sql:tickets#3",
     "sql:tickets#6",
     "sql:equipment#1",
     "sql:equipment#6"
    ],
    "user_id": 1,
    "words": [
     "which",
     "router",
     "tickets",
     "open"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "status",
       "equipment_id"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "planning",
      "policy"
     ],
     "memory": "none"
    },
    "sql": [
     "SELECT id, status, equipment_id FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 7,
    "tokens": 259,
    "records": [
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.44
     },
     {
      "source": "doc:planning_service_intervals.txt",
      "text": "Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel.",
      "score": 0.38
     },
     {
      "source": "sql:tickets#1",
      "text": "tickets: id=1, status=open, equipment_id=1",
      "score": 0.25
     },
     {
      "source": "sql:tickets#3",
      "text": "tickets: id=3, status=open, equipment_id=3",
      "score": 0.25
     },
     {
      "source": "sql:tickets#6",
      "text": "tickets: id=6, status=open, equipment_id=6",
      "score": 0.25
     },
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.25
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.25
     }
    ]
   }
  }
 },
 {
  "question": "What is the status of the X200 router?",
  "results": {
   "technician": {
    "user": "Tom",
    "answer": null,
    "sources": [
     "sql:equipment#1",
     "sql:equipment#6",
     "memory#1",
     "doc:manual_x200_reset.txt",
     "doc:manual_firewall_update.txt",
     "doc:manual_ups_battery.txt",
     "sql:tickets#1"
    ],
    "user_id": 4,
    "words": [
     "status",
     "x200",
     "router"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "own",
     "doc_tags": [
      "manual"
     ],
     "memory": "own"
    },
    "sql": [
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets WHERE assigned_to = 4",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 7,
    "tokens": 385,
    "records": [
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.67
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.67
     },
     {
      "source": "memory#1",
      "text": "Tom already tried swapping the power supply on the Acme X200 router.",
      "score": 0.67
     },
     {
      "source": "doc:manual_x200_reset.txt",
      "text": "X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.",
      "score": 0.55
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.41
     },
     {
      "source": "doc:manual_ups_battery.txt",
      "text": "UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.",
      "score": 0.34
     },
     {
      "source": "sql:tickets#1",
      "text": "tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating",
      "score": 0.33
     }
    ]
   },
   "supervisor": {
    "user": "Sam",
    "answer": null,
    "sources": [
     "sql:equipment#1",
     "sql:equipment#6",
     "memory#1",
     "doc:manual_x200_reset.txt",
     "doc:manual_firewall_update.txt",
     "doc:policy_sla.txt",
     "sql:tickets#1",
     "sql:tickets#6",
     "sql:tickets#7",
     "memory#3"
    ],
    "user_id": 2,
    "words": [
     "status",
     "x200",
     "router"
    ],
    "rules": {
     "sql": {
      "users": [
       "id",
       "name",
       "role"
      ],
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "manual",
      "policy"
     ],
     "memory": "team"
    },
    "sql": [
     "SELECT id, name, role FROM users",
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 10,
    "tokens": 446,
    "records": [
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.67
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.67
     },
     {
      "source": "memory#1",
      "text": "Tom already tried swapping the power supply on the Acme X200 router.",
      "score": 0.67
     },
     {
      "source": "doc:manual_x200_reset.txt",
      "text": "X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.",
      "score": 0.55
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.41
     },
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.39
     },
     {
      "source": "sql:tickets#1",
      "text": "tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating",
      "score": 0.33
     },
     {
      "source": "sql:tickets#6",
      "text": "tickets: id=6, assigned_to=6, status=open, equipment_id=6, notes=Router rebooting randomly, suspect power supply",
      "score": 0.33
     },
     {
      "source": "sql:tickets#7",
      "text": "tickets: id=7, assigned_to=2, status=closed, equipment_id=1, notes=Reset router and reconfigured WAN",
      "score": 0.33
     },
     {
      "source": "memory#3",
      "text": "Sam wants Priority-1 router tickets escalated to him directly.",
      "score": 0.33
     }
    ]
   },
   "planner": {
    "user": "Priya",
    "answer": null,
    "sources": [
     "sql:equipment#1",
     "sql:equipment#6",
     "doc:planning_service_intervals.txt",
     "doc:policy_sla.txt"
    ],
    "user_id": 1,
    "words": [
     "status",
     "x200",
     "router"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "status",
       "equipment_id"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "planning",
      "policy"
     ],
     "memory": "none"
    },
    "sql": [
     "SELECT id, status, equipment_id FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 4,
    "tokens": 226,
    "records": [
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.67
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.67
     },
     {
      "source": "doc:planning_service_intervals.txt",
      "text": "Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel.",
      "score": 0.41
     },
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.39
     }
    ]
   }
  }
 },
 {
  "question": "How do I reset the X200 router?",
  "results": {
   "technician": {
    "user": "Tom",
    "answer": null,
    "sources": [
     "doc:manual_x200_reset.txt",
     "sql:equipment#1",
     "sql:equipment#6",
     "memory#1",
     "doc:manual_firewall_update.txt",
     "doc:manual_ups_battery.txt",
     "sql:tickets#1"
    ],
    "user_id": 4,
    "words": [
     "reset",
     "x200",
     "router"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "own",
     "doc_tags": [
      "manual"
     ],
     "memory": "own"
    },
    "sql": [
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets WHERE assigned_to = 4",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 7,
    "tokens": 385,
    "records": [
     {
      "source": "doc:manual_x200_reset.txt",
      "text": "X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.",
      "score": 0.77
     },
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.67
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.67
     },
     {
      "source": "memory#1",
      "text": "Tom already tried swapping the power supply on the Acme X200 router.",
      "score": 0.67
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.44
     },
     {
      "source": "doc:manual_ups_battery.txt",
      "text": "UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.",
      "score": 0.35
     },
     {
      "source": "sql:tickets#1",
      "text": "tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating",
      "score": 0.33
     }
    ]
   },
   "supervisor": {
    "user": "Sam",
    "answer": null,
    "sources": [
     "doc:manual_x200_reset.txt",
     "sql:tickets#7",
     "sql:equipment#1",
     "sql:equipment#6",
     "memory#1",
     "doc:manual_firewall_update.txt",
     "doc:policy_sla.txt",
     "sql:tickets#1",
     "sql:tickets#6",
     "memory#3"
    ],
    "user_id": 2,
    "words": [
     "reset",
     "x200",
     "router"
    ],
    "rules": {
     "sql": {
      "users": [
       "id",
       "name",
       "role"
      ],
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "manual",
      "policy"
     ],
     "memory": "team"
    },
    "sql": [
     "SELECT id, name, role FROM users",
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 10,
    "tokens": 446,
    "records": [
     {
      "source": "doc:manual_x200_reset.txt",
      "text": "X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.",
      "score": 0.77
     },
     {
      "source": "sql:tickets#7",
      "text": "tickets: id=7, assigned_to=2, status=closed, equipment_id=1, notes=Reset router and reconfigured WAN",
      "score": 0.67
     },
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.67
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.67
     },
     {
      "source": "memory#1",
      "text": "Tom already tried swapping the power supply on the Acme X200 router.",
      "score": 0.67
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.44
     },
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.37
     },
     {
      "source": "sql:tickets#1",
      "text": "tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating",
      "score": 0.33
     },
     {
      "source": "sql:tickets#6",
      "text": "tickets: id=6, assigned_to=6, status=open, equipment_id=6, notes=Router rebooting randomly, suspect power supply",
      "score": 0.33
     },
     {
      "source": "memory#3",
      "text": "Sam wants Priority-1 router tickets escalated to him directly.",
      "score": 0.33
     }
    ]
   },
   "planner": {
    "user": "Priya",
    "answer": null,
    "sources": [
     "sql:equipment#1",
     "sql:equipment#6",
     "doc:planning_service_intervals.txt",
     "doc:policy_sla.txt"
    ],
    "user_id": 1,
    "words": [
     "reset",
     "x200",
     "router"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "status",
       "equipment_id"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "planning",
      "policy"
     ],
     "memory": "none"
    },
    "sql": [
     "SELECT id, status, equipment_id FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 4,
    "tokens": 226,
    "records": [
     {
      "source": "sql:equipment#1",
      "text": "equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14",
      "score": 0.67
     },
     {
      "source": "sql:equipment#6",
      "text": "equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05",
      "score": 0.67
     },
     {
      "source": "doc:planning_service_intervals.txt",
      "text": "Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel.",
      "score": 0.38
     },
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.37
     }
    ]
   }
  }
 },
 {
  "question": "What are the SLA rules for priority tickets?",
  "results": {
   "technician": {
    "user": "Tom",
    "answer": null,
    "sources": [
     "doc:manual_ups_battery.txt",
     "doc:manual_firewall_update.txt",
     "doc:manual_x200_reset.txt"
    ],
    "user_id": 4,
    "words": [
     "sla",
     "rules",
     "priority",
     "tickets"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "own",
     "doc_tags": [
      "manual"
     ],
     "memory": "own"
    },
    "sql": [
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets WHERE assigned_to = 4",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 3,
    "tokens": 296,
    "records": [
     {
      "source": "doc:manual_ups_battery.txt",
      "text": "UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.",
      "score": 0.35
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.35
     },
     {
      "source": "doc:manual_x200_reset.txt",
      "text": "X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.",
      "score": 0.33
     }
    ]
   },
   "supervisor": {
    "user": "Sam",
    "answer": null,
    "sources": [
     "doc:policy_sla.txt",
     "memory#3",
     "doc:manual_ups_battery.txt",
     "doc:manual_firewall_update.txt"
    ],
    "user_id": 2,
    "words": [
     "sla",
     "rules",
     "priority",
     "tickets"
    ],
    "rules": {
     "sql": {
      "users": [
       "id",
       "name",
       "role"
      ],
      "tickets": [
       "id",
       "assigned_to",
       "status",
       "equipment_id",
       "notes"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "manual",
      "policy"
     ],
     "memory": "team"
    },
    "sql": [
     "SELECT id, name, role FROM users",
     "SELECT id, assigned_to, status, equipment_id, notes FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 4,
    "tokens": 287,
    "records": [
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.56
     },
     {
      "source": "memory#3",
      "text": "Sam wants Priority-1 router tickets escalated to him directly.",
      "score": 0.5
     },
     {
      "source": "doc:manual_ups_battery.txt",
      "text": "UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.",
      "score": 0.35
     },
     {
      "source": "doc:manual_firewall_update.txt",
      "text": "Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.",
      "score": 0.35
     }
    ]
   },
   "planner": {
    "user": "Priya",
    "answer": null,
    "sources": [
     "doc:policy_sla.txt",
     "doc:planning_service_intervals.txt"
    ],
    "user_id": 1,
    "words": [
     "sla",
     "rules",
     "priority",
     "tickets"
    ],
    "rules": {
     "sql": {
      "tickets": [
       "id",
       "status",
       "equipment_id"
      ],
      "equipment": [
       "id",
       "name",
       "location",
       "last_service"
      ]
     },
     "row_scope": "all",
     "doc_tags": [
      "planning",
      "policy"
     ],
     "memory": "none"
    },
    "sql": [
     "SELECT id, status, equipment_id FROM tickets",
     "SELECT id, name, location, last_service FROM equipment"
    ],
    "found": 2,
    "tokens": 185,
    "records": [
     {
      "source": "doc:policy_sla.txt",
      "text": "Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.",
      "score": 0.56
     },
     {
      "source": "doc:planning_service_intervals.txt",
      "text": "Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel.",
      "score": 0.38
     }
    ]
   }
  }
 }
];
