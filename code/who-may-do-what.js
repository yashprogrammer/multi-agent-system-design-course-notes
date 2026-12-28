window.CODE = [
 {
  "id": "roles",
  "title": "The five roles",
  "file": "identity.py",
  "from": 16,
  "to": 68,
  "marks": [
   {
    "lines": [
     16,
     16
    ],
    "say": "The whole list. There is no sixth role, and no role that includes all the others."
   },
   {
    "lines": [
     62,
     62
    ],
    "say": "The role comes out of the <b>signed login token</b>. Nothing a person types in the chat can change it."
   },
   {
    "lines": [
     66,
     67
    ],
    "say": "A token with any other role is refused before the request does anything."
   }
  ],
  "code": [
   [
    16,
    "ROLES = (\"customer\", \"approver\", \"senior_approver\", \"admin\", \"platform_admin\")"
   ],
   [
    17,
    ""
   ],
   [
    18,
    ""
   ],
   [
    60,
    ""
   ],
   [
    61,
    "    def login(self, token: str) -> Principal:"
   ],
   [
    62,
    "        return self._known(Principal(**self._open(\"login\", token)))"
   ],
   [
    63,
    ""
   ],
   [
    64,
    "    @staticmethod"
   ],
   [
    65,
    "    def _known(who: Principal) -> Principal:"
   ],
   [
    66,
    "        if who.role not in ROLES:"
   ],
   [
    67,
    "            raise NotAllowed(\"unknown role\")"
   ],
   [
    68,
    "        return who"
   ]
  ],
  "defs": []
 },
 {
  "id": "own-orders",
  "title": "Only your own orders",
  "file": "toolgate.py",
  "from": 149,
  "to": 159,
  "marks": [
   {
    "lines": [
     152,
     152
    ],
    "say": "Looks only in the customer's own shop. The shop comes from the signed identity, not from the agent."
   },
   {
    "lines": [
     155,
     155
    ],
    "say": "Asks the rules: is the owner of this order the person who is signed in?"
   },
   {
    "lines": [
     157,
     158
    ],
    "say": "Someone else's order gives <b>the same message</b> as an order that doesn't exist. So nobody can find out which order numbers are real."
   }
  ],
  "code": [
   [
    149,
    "def _order(self, who: Handoff, tool: str, order_id: str) -> dict:"
   ],
   [
    150,
    "    \"\"\"An order, but only for its owner. Someone else's order looks the"
   ],
   [
    151,
    "    same as one that does not exist, so nothing leaks.\"\"\""
   ],
   [
    152,
    "    order = self._get(who, f\"ORDER#{order_id}\")"
   ],
   [
    153,
    "    if order is None:"
   ],
   [
    154,
    "        raise NotPossible(f\"Order {order_id} was not found on this account.\")"
   ],
   [
    155,
    "    ruling = self._allowed(who, tool, owner=order[\"user_id\"])"
   ],
   [
    156,
    "    if not ruling.allowed:"
   ],
   [
    157,
    "        self._refuse(who, tool, {\"order_id\": order_id}, ruling)"
   ],
   [
    158,
    "        raise NotPossible(f\"Order {order_id} was not found on this account.\")"
   ],
   [
    159,
    "    return order"
   ]
  ],
  "defs": [
   {
    "name": "Handoff",
    "file": "identity.py",
    "from": 31,
    "to": 38
   },
   {
    "name": "_get",
    "file": "toolgate.py",
    "from": 135,
    "to": 140
   },
   {
    "name": "NotPossible",
    "file": "shop.py",
    "from": 27,
    "to": 28
   },
   {
    "name": "_allowed",
    "file": "toolgate.py",
    "from": 122,
    "to": 126
   },
   {
    "name": "_refuse",
    "file": "toolgate.py",
    "from": 128,
    "to": 132
   }
  ]
 },
 {
  "id": "decide",
  "title": "Who decides on a refund",
  "file": "approvals.py",
  "from": 44,
  "to": 61,
  "marks": [
   {
    "lines": [
     46,
     47
    ],
    "say": "Only these two roles get in. A shop admin stops here."
   },
   {
    "lines": [
     54,
     55
    ],
    "say": "<b>Separation of duties</b> in one line: whoever asked can't decide."
   },
   {
    "lines": [
     56,
     57
    ],
    "say": "Level 2 means it moved up after 24 hours. From then on Amy is refused and Sam can decide."
   },
   {
    "lines": [
     60,
     61
    ],
    "say": "A no needs a reason, because the customer will read it."
   }
  ],
  "code": [
   [
    44,
    "@staticmethod"
   ],
   [
    45,
    "def _staff(who: Principal) -> None:"
   ],
   [
    46,
    "    if who.role not in (\"approver\", \"senior_approver\"):"
   ],
   [
    47,
    "        raise NotAllowed(\"Only an approver can do this.\")"
   ],
   [
    48,
    ""
   ],
   [
    49,
    "def decide(self, who: Principal, approval_id: str, approve: bool, reason: str = \"\") -> dict:"
   ],
   [
    50,
    "    self._staff(who)"
   ],
   [
    51,
    "    a = self.table.get(keys.shop(who.tenant), f\"APPROVAL#{approval_id}\")"
   ],
   [
    52,
    "    if not a:"
   ],
   [
    53,
    "        raise NotPossible(\"No such request.\")"
   ],
   [
    54,
    "    if a[\"requested_by\"] == who.user_id:"
   ],
   [
    55,
    "        raise NotAllowed(\"You cannot decide on your own request.\")"
   ],
   [
    56,
    "    if a[\"level\"] == 2 and who.role != \"senior_approver\":"
   ],
   [
    57,
    "        raise NotAllowed(\"This one has moved up to a senior approver.\")"
   ],
   [
    58,
    "    if a[\"status\"] != \"waiting\":"
   ],
   [
    59,
    "        raise NotPossible(\"Someone already decided this one.\")"
   ],
   [
    60,
    "    if not approve and not reason.strip():"
   ],
   [
    61,
    "        raise NotPossible(\"Give a reason, because the customer will see it.\")"
   ]
  ],
  "defs": [
   {
    "name": "Principal",
    "file": "identity.py",
    "from": 24,
    "to": 27
   },
   {
    "name": "NotAllowed",
    "file": "identity.py",
    "from": 19,
    "to": 20
   },
   {
    "name": "get",
    "file": "ports.py",
    "from": 45,
    "to": 45
   },
   {
    "name": "shop",
    "file": "keys.py",
    "from": 10,
    "to": 11
   },
   {
    "name": "NotPossible",
    "file": "shop.py",
    "from": 27,
    "to": 28
   }
  ]
 },
 {
  "id": "limits",
  "title": "The $200 limit and the 30 days",
  "file": "policies/urban-nest.cedar",
  "from": 7,
  "to": 17,
  "marks": [
   {
    "lines": [
     10,
     10
    ],
    "say": "20,000 cents is $200. Refunds of the last 24 hours are added, so splitting a large refund into small ones doesn't help."
   },
   {
    "lines": [
     11,
     11
    ],
    "say": "The way past the limit: a person said yes."
   },
   {
    "lines": [
     17,
     17
    ],
    "say": "The 30 days have <b>no \"unless\"</b>. That is why nobody can approve a late return, not even Sam."
   }
  ],
  "code": [
   [
    7,
    "@id(\"refund-limit\")"
   ],
   [
    8,
    "forbid(principal, action, resource == Shop::\"urban-nest\")"
   ],
   [
    9,
    "when { context has refund_cents && context.refund_cents > 0 &&"
   ],
   [
    10,
    "       context.refund_cents + context.refunded_today_cents > 20000 }"
   ],
   [
    11,
    "unless { context.approved_by_person };"
   ],
   [
    12,
    ""
   ],
   [
    13,
    "// Returns and exchanges close 30 days after delivery. Nobody can approve past"
   ],
   [
    14,
    "// this in the chat."
   ],
   [
    15,
    "@id(\"return-window\")"
   ],
   [
    16,
    "forbid(principal, action in Action::\"AfterDelivery\", resource == Shop::\"urban-nest\")"
   ],
   [
    17,
    "when { context has days_since_delivery && context.days_since_delivery > 30 };"
   ]
  ],
  "defs": []
 },
 {
  "id": "late",
  "title": "Moving up after 24 hours",
  "file": "approvals.py",
  "from": 98,
  "to": 110,
  "marks": [
   {
    "lines": [
     100,
     100
    ],
    "say": "On AWS this runs every minute. It finds every request whose deadline has passed."
   },
   {
    "lines": [
     105,
     105
    ],
    "say": "Level 2 sends it to a senior approver, with a new deadline."
   },
   {
    "lines": [
     106,
     107
    ],
    "say": "The move is written to the audit log in the same step."
   }
  ],
  "code": [
   [
    98,
    "def move_up_late_ones(self) -> int:"
   ],
   [
    99,
    "    \"\"\"No answer in time: a senior approver gets it, with a new deadline.\"\"\""
   ],
   [
    100,
    "    late = self.table.due(\"APPROVALS#waiting\", stamp())"
   ],
   [
    101,
    "    for a in late:"
   ],
   [
    102,
    "        deadline = now() + TENANTS[a[\"tenant\"]].approval_hours * HOUR"
   ],
   [
    103,
    "        try:"
   ],
   [
    104,
    "            self.table.write("
   ],
   [
    105,
    "                Put({**a, \"level\": 2, \"deadline\": deadline, \"gsk\": stamp(deadline)}),"
   ],
   [
    106,
    "                *self.audit.ops(a[\"tenant\"], a[\"conversation_id\"], \"system\","
   ],
   [
    107,
    "                                \"moved to a senior approver\", approval=a[\"id\"]))"
   ],
   [
    108,
    "        except Conflict:"
   ],
   [
    109,
    "            continue"
   ],
   [
    110,
    "    return len(late)"
   ]
  ],
  "defs": [
   {
    "name": "due",
    "file": "ports.py",
    "from": 48,
    "to": 48
   },
   {
    "name": "stamp",
    "file": "clock.py",
    "from": 25,
    "to": 27
   },
   {
    "name": "now",
    "file": "clock.py",
    "from": 10,
    "to": 11
   },
   {
    "name": "TENANTS",
    "file": "tenants.py",
    "from": 31,
    "to": 34
   },
   {
    "name": "HOUR",
    "file": "approvals.py",
    "from": 22,
    "to": 22
   },
   {
    "name": "write",
    "file": "ports.py",
    "from": 49,
    "to": 49
   },
   {
    "name": "Put",
    "file": "ports.py",
    "from": 25,
    "to": 27
   },
   {
    "name": "ops",
    "file": "journal.py",
    "from": 59,
    "to": 68
   },
   {
    "name": "Conflict",
    "file": "ports.py",
    "from": 20,
    "to": 21
   }
  ]
 },
 {
  "id": "admin",
  "title": "What a shop admin can't change",
  "file": "people.py",
  "from": 99,
  "to": 114,
  "marks": [
   {
    "lines": [
     100,
     101
    ],
    "say": "Only a shop admin manages logins. The admin for all shops is a different role, so Pia stops here too."
   },
   {
    "lines": [
     109,
     109
    ],
    "say": "Searches the list of the admin's <b>own shop</b>. People of another shop are not in it."
   },
   {
    "lines": [
     112,
     113
    ],
    "say": "Ada can't give herself another role, or lock herself out."
   }
  ],
  "code": [
   [
    99,
    "def _admin(who: Principal) -> None:"
   ],
   [
    100,
    "    if who.role != \"admin\":"
   ],
   [
    101,
    "        raise NotAllowed(\"Only an admin can do this.\")"
   ],
   [
    102,
    ""
   ],
   [
    103,
    "@staticmethod"
   ],
   [
    104,
    "def _staff_role(role: str) -> None:"
   ],
   [
    105,
    "    if role not in STAFF_ROLES:"
   ],
   [
    106,
    "        raise NotPossible(\"There is no such role.\")"
   ],
   [
    107,
    ""
   ],
   [
    108,
    "def _other(self, who: Principal, user_id: str) -> dict:"
   ],
   [
    109,
    "    p = next((p for p in self.list(who) if p[\"user_id\"] == user_id), None)"
   ],
   [
    110,
    "    if p is None:"
   ],
   [
    111,
    "        raise NotPossible(\"There is no such person in this shop.\")"
   ],
   [
    112,
    "    if user_id == who.user_id:"
   ],
   [
    113,
    "        raise NotPossible(\"You can't change your own login.\")"
   ],
   [
    114,
    "    return p"
   ]
  ],
  "defs": [
   {
    "name": "Principal",
    "file": "identity.py",
    "from": 24,
    "to": 27
   },
   {
    "name": "NotAllowed",
    "file": "identity.py",
    "from": 19,
    "to": 20
   },
   {
    "name": "STAFF_ROLES",
    "file": "people.py",
    "from": 23,
    "to": 23
   },
   {
    "name": "NotPossible",
    "file": "shop.py",
    "from": 27,
    "to": 28
   },
   {
    "name": "list",
    "file": "people.py",
    "from": 63,
    "to": 68
   }
  ]
 },
 {
  "id": "documents",
  "title": "Who manages documents",
  "file": "documents.py",
  "from": 57,
  "to": 65,
  "marks": [
   {
    "lines": [
     59,
     62
    ],
    "say": "Pia may choose any shop that exists."
   },
   {
    "lines": [
     63,
     64
    ],
    "say": "Everyone else must be an admin, and may only ask for their own shop."
   },
   {
    "lines": [
     65,
     65
    ],
    "say": "Ada's shop comes from her login, never from the page."
   }
  ],
  "code": [
   [
    57,
    "def shop_for(who: Principal, asked: str | None) -> str:"
   ],
   [
    58,
    "    \"\"\"Which shop this person works on now. Never taken on trust from the page.\"\"\""
   ],
   [
    59,
    "    if who.role == \"platform_admin\":"
   ],
   [
    60,
    "        if asked not in TENANTS:"
   ],
   [
    61,
    "            raise NotPossible(\"Choose a company first.\")"
   ],
   [
    62,
    "        return asked"
   ],
   [
    63,
    "    if who.role != \"admin\" or asked not in (None, \"\", who.tenant):"
   ],
   [
    64,
    "        raise NotAllowed(\"Only an admin of this company can do this.\")"
   ],
   [
    65,
    "    return who.tenant"
   ]
  ],
  "defs": [
   {
    "name": "Principal",
    "file": "identity.py",
    "from": 24,
    "to": 27
   },
   {
    "name": "TENANTS",
    "file": "tenants.py",
    "from": 31,
    "to": 34
   },
   {
    "name": "NotPossible",
    "file": "shop.py",
    "from": 27,
    "to": 28
   },
   {
    "name": "NotAllowed",
    "file": "identity.py",
    "from": 19,
    "to": 20
   }
  ]
 },
 {
  "id": "off-switch",
  "title": "The off switch",
  "file": "agents.py",
  "from": 255,
  "to": 259,
  "marks": [
   {
    "lines": [
     255,
     255
    ],
    "say": "Runs before <b>every</b> call to the AI model, so an agent stops even in the middle of its work. The tool gate checks the same switch before every tool."
   },
   {
    "lines": [
     258,
     258
    ],
    "say": "The switch belongs to one shop, so Ada can't stop an agent in another shop."
   },
   {
    "lines": [
     259,
     259
    ],
    "say": "The agent stops, and a person takes over the chat."
   }
  ],
  "code": [
   [
    255,
    "@before_model"
   ],
   [
    256,
    "def switch(state, runtime) -> None:"
   ],
   [
    257,
    "    who = self.identity.open_handoff(runtime.context.handoff)"
   ],
   [
    258,
    "    if is_off(self.table, who.tenant, name):"
   ],
   [
    259,
    "        raise AgentOff(name)"
   ]
  ],
  "defs": [
   {
    "name": "open_handoff",
    "file": "identity.py",
    "from": 73,
    "to": 74
   },
   {
    "name": "is_off",
    "file": "switches.py",
    "from": 17,
    "to": 18
   },
   {
    "name": "AgentOff",
    "file": "switches.py",
    "from": 13,
    "to": 14
   }
  ]
 }
];
