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
    "context": "[sql:tickets#1] tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating\n[doc:manual_x200_reset.txt] X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.\n[doc:manual_ups_battery.txt] UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.\n[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[memory#1] Tom already tried swapping the power supply on the Acme X200 router."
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
    "context": "[sql:tickets#1] tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating\n[sql:tickets#6] tickets: id=6, assigned_to=6, status=open, equipment_id=6, notes=Router rebooting randomly, suspect power supply\n[memory#3] Sam wants Priority-1 router tickets escalated to him directly.\n[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.\n[doc:manual_x200_reset.txt] X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.\n[sql:tickets#3] tickets: id=3, assigned_to=5, status=open, equipment_id=3, notes=Firewall firmware overdue for update\n[sql:tickets#7] tickets: id=7, assigned_to=2, status=closed, equipment_id=1, notes=Reset router and reconfigured WAN\n[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[memory#1] Tom already tried swapping the power supply on the Acme X200 router."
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
    "context": "[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.\n[doc:planning_service_intervals.txt] Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel.\n[sql:tickets#1] tickets: id=1, status=open, equipment_id=1\n[sql:tickets#3] tickets: id=3, status=open, equipment_id=3\n[sql:tickets#6] tickets: id=6, status=open, equipment_id=6\n[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05"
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
    "context": "[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[memory#1] Tom already tried swapping the power supply on the Acme X200 router.\n[doc:manual_x200_reset.txt] X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.\n[doc:manual_ups_battery.txt] UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.\n[sql:tickets#1] tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating"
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
    "context": "[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[memory#1] Tom already tried swapping the power supply on the Acme X200 router.\n[doc:manual_x200_reset.txt] X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.\n[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.\n[sql:tickets#1] tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating\n[sql:tickets#6] tickets: id=6, assigned_to=6, status=open, equipment_id=6, notes=Router rebooting randomly, suspect power supply\n[sql:tickets#7] tickets: id=7, assigned_to=2, status=closed, equipment_id=1, notes=Reset router and reconfigured WAN\n[memory#3] Sam wants Priority-1 router tickets escalated to him directly."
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
    "context": "[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[doc:planning_service_intervals.txt] Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel.\n[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note."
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
    "context": "[doc:manual_x200_reset.txt] X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.\n[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[memory#1] Tom already tried swapping the power supply on the Acme X200 router.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.\n[doc:manual_ups_battery.txt] UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.\n[sql:tickets#1] tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating"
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
    "context": "[doc:manual_x200_reset.txt] X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit.\n[sql:tickets#7] tickets: id=7, assigned_to=2, status=closed, equipment_id=1, notes=Reset router and reconfigured WAN\n[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[memory#1] Tom already tried swapping the power supply on the Acme X200 router.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.\n[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.\n[sql:tickets#1] tickets: id=1, assigned_to=4, status=open, equipment_id=1, notes=Router offline since morning, customer Acme escalating\n[sql:tickets#6] tickets: id=6, assigned_to=6, status=open, equipment_id=6, notes=Router rebooting randomly, suspect power supply\n[memory#3] Sam wants Priority-1 router tickets escalated to him directly."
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
    "context": "[sql:equipment#1] equipment: id=1, name=X200 router, location=Acme HQ, last_service=2025-08-14\n[sql:equipment#6] equipment: id=6, name=X200 router, location=Globex annex, last_service=2025-06-05\n[doc:planning_service_intervals.txt] Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel.\n[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note."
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
    "context": "[doc:manual_ups_battery.txt] UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback.\n[doc:manual_x200_reset.txt] X200 router: factory reset procedure\n\nHold the recessed reset button for 10 seconds until the power LED blinks amber. Release and wait two minutes for the unit to reboot.\n\nAfter reset, log in at 192.168.1.1 with the default credentials printed on the base label and reconfigure the WAN settings (PPPoE or DHCP, per the customer's ISP sheet).\n\nIf the router reboots randomly after reset, suspect the power supply. Swap the adapter before replacing the unit."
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
    "context": "[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.\n[memory#3] Sam wants Priority-1 router tickets escalated to him directly.\n[doc:manual_ups_battery.txt] UPS-1500: battery replacement\n\nRun the self-test from the front panel before replacing anything. A failed self-test with the red battery icon means the battery pack is at end of life (typically 3 to 4 years).\n\nPower down protected equipment, switch the UPS off, and unplug it. Slide off the front cover, disconnect the battery connector, and swap the pack. Record the install date on the sticker.\n[doc:manual_firewall_update.txt] Z5 firewall: firmware update\n\nBack up the running configuration before updating. Upload the signed firmware image from the admin console under System > Firmware, and apply it outside business hours.\n\nThe unit reboots twice. Confirm VPN tunnels and WAN failover after the second boot, and keep the old image for rollback."
   },
   "planner": {
    "user": "Priya",
    "answer": null,
    "sources": [
     "doc:policy_sla.txt",
     "doc:planning_service_intervals.txt"
    ],
    "context": "[doc:policy_sla.txt] Service level policy\n\nPriority-1 tickets (customer fully offline) require a first response within 1 hour and an on-site visit within 4 hours.\n\nPriority-2 tickets (degraded service) require a first response within 4 hours and resolution within 2 business days.\n\nTickets pending on the customer for more than 5 days may be closed by a supervisor with a note.\n[doc:planning_service_intervals.txt] Preventive maintenance intervals\n\nRouters and switches are serviced every 12 months. Firewalls every 6 months, including firmware review.\n\nUPS units are serviced every 12 months, with battery replacement every 36 months or on a failed self-test.\n\nEquipment with no service in the last 12 months should be scheduled in the next planning cycle, grouped by site to reduce travel."
   }
  }
 }
];
