window.CODE = [
 {
  "id": "roles",
  "title": "The five roles",
  "file": "security/identity.py",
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
  "file": "agents/toolgate.py",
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
    "file": "security/identity.py",
    "from": 31,
    "to": 38
   },
   {
    "name": "_get",
    "file": "agents/toolgate.py",
    "from": 135,
    "to": 140
   },
   {
    "name": "NotPossible",
    "file": "shop/shop.py",
    "from": 27,
    "to": 28
   },
   {
    "name": "_allowed",
    "file": "agents/toolgate.py",
    "from": 122,
    "to": 126
   },
   {
    "name": "_refuse",
    "file": "agents/toolgate.py",
    "from": 128,
    "to": 132
   }
  ]
 },
 {
  "id": "decide",
  "title": "Who decides on a refund",
  "file": "shop/approvals.py",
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
    "file": "security/identity.py",
    "from": 24,
    "to": 27
   },
   {
    "name": "NotAllowed",
    "file": "security/identity.py",
    "from": 19,
    "to": 20
   },
   {
    "name": "get",
    "file": "core/ports.py",
    "from": 45,
    "to": 45
   },
   {
    "name": "shop",
    "file": "core/keys.py",
    "from": 10,
    "to": 11
   },
   {
    "name": "NotPossible",
    "file": "shop/shop.py",
    "from": 27,
    "to": 28
   }
  ]
 },
 {
  "id": "limits",
  "title": "The $200 limit and the 30 days",
  "file": "security/policies/urban-nest.cedar",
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
  "file": "shop/approvals.py",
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
    "file": "core/ports.py",
    "from": 48,
    "to": 48
   },
   {
    "name": "stamp",
    "file": "core/clock.py",
    "from": 25,
    "to": 27
   },
   {
    "name": "now",
    "file": "core/clock.py",
    "from": 10,
    "to": 11
   },
   {
    "name": "TENANTS",
    "file": "core/tenants.py",
    "from": 33,
    "to": 37
   },
   {
    "name": "HOUR",
    "file": "shop/approvals.py",
    "from": 22,
    "to": 22
   },
   {
    "name": "write",
    "file": "core/ports.py",
    "from": 49,
    "to": 49
   },
   {
    "name": "Put",
    "file": "core/ports.py",
    "from": 25,
    "to": 27
   },
   {
    "name": "ops",
    "file": "core/journal.py",
    "from": 59,
    "to": 68
   },
   {
    "name": "Conflict",
    "file": "core/ports.py",
    "from": 20,
    "to": 21
   }
  ]
 },
 {
  "id": "admin",
  "title": "What a shop admin can't change",
  "file": "security/people.py",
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
    "file": "security/identity.py",
    "from": 24,
    "to": 27
   },
   {
    "name": "NotAllowed",
    "file": "security/identity.py",
    "from": 19,
    "to": 20
   },
   {
    "name": "STAFF_ROLES",
    "file": "security/people.py",
    "from": 23,
    "to": 23
   },
   {
    "name": "NotPossible",
    "file": "shop/shop.py",
    "from": 27,
    "to": 28
   },
   {
    "name": "list",
    "file": "security/people.py",
    "from": 63,
    "to": 68
   }
  ]
 },
 {
  "id": "documents",
  "title": "Who manages documents",
  "file": "knowledge/documents.py",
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
    "file": "security/identity.py",
    "from": 24,
    "to": 27
   },
   {
    "name": "TENANTS",
    "file": "core/tenants.py",
    "from": 33,
    "to": 37
   },
   {
    "name": "NotPossible",
    "file": "shop/shop.py",
    "from": 27,
    "to": 28
   },
   {
    "name": "NotAllowed",
    "file": "security/identity.py",
    "from": 19,
    "to": 20
   }
  ]
 },
 {
  "id": "off-switch",
  "title": "The off switch",
  "file": "agents/agents.py",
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
    "file": "security/identity.py",
    "from": 73,
    "to": 74
   },
   {
    "name": "is_off",
    "file": "security/switches.py",
    "from": 17,
    "to": 18
   },
   {
    "name": "AgentOff",
    "file": "security/switches.py",
    "from": 13,
    "to": 14
   }
  ]
 },
 {
  "id": "deny",
  "title": "Nothing is allowed without a rule",
  "file": "security/policies/shared.cedar",
  "from": 1,
  "to": 19,
  "marks": [
   {
    "lines": [
     1,
     2
    ],
    "say": "The base of all rules: no rule means no."
   },
   {
    "lines": [
     19,
     19
    ],
    "say": "The only rule that lets an agent send money back. It names one agent."
   }
  ],
  "code": [
   [
    1,
    "// What each agent may do, in every shop. Nothing is allowed unless a rule"
   ],
   [
    2,
    "// here permits it, and a \"forbid\" always wins."
   ],
   [
    3,
    "//"
   ],
   [
    4,
    "//   principal  the agent          Agent::\"refund_agent\""
   ],
   [
    5,
    "//   action     the tool           Action::\"cancel_pending_order\""
   ],
   [
    6,
    "//   resource   the shop           Shop::\"urban-nest\""
   ],
   [
    7,
    "//   context    facts worked out by our code, never by the model"
   ],
   [
    8,
    ""
   ],
   [
    9,
    "@id(\"everyone-can-look-up-help\")"
   ],
   [
    10,
    "permit(principal in AgentGroup::\"specialists\", action == Action::\"search_help\", resource);"
   ],
   [
    11,
    ""
   ],
   [
    12,
    "@id(\"shop-agents-can-read-orders\")"
   ],
   [
    13,
    "permit(principal in AgentGroup::\"order-readers\", action in Action::\"ReadShop\", resource);"
   ],
   [
    14,
    ""
   ],
   [
    15,
    "@id(\"order-agent-changes-pending-orders\")"
   ],
   [
    16,
    "permit(principal == Agent::\"order_agent\", action in Action::\"ChangePending\", resource);"
   ],
   [
    17,
    ""
   ],
   [
    18,
    "@id(\"refund-agent-sends-money-back\")"
   ],
   [
    19,
    "permit(principal == Agent::\"refund_agent\", action in Action::\"SendMoneyBack\", resource);"
   ]
  ],
  "defs": []
 },
 {
  "id": "one-shop",
  "title": "Keys that open only one shop",
  "file": "infra/app.py",
  "from": 165,
  "to": 171,
  "marks": [
   {
    "lines": [
     167,
     167
    ],
    "say": "The shop's name is stamped on the temporary keys. It becomes part of the rule."
   },
   {
    "lines": [
     168,
     168
    ],
    "say": "Only rows whose key begins with this shop's name. AWS refuses all others, even if our code has a mistake."
   }
  ],
  "code": [
   [
    165,
    "one_shop = iam.Role(self, \"OneShop\", role_name=f\"{NAME}-one-shop\", max_session_duration=Duration.hours(1),"
   ],
   [
    166,
    "                    assumed_by=iam.SessionTagsPrincipal(iam.ArnPrincipal(runs.role.role_arn)))"
   ],
   [
    167,
    "mine = \"T#${aws:PrincipalTag/tenant}\""
   ],
   [
    168,
    "rows = {\"ForAllValues:StringLike\": {\"dynamodb:LeadingKeys\": [mine, f\"{mine}#*\"]},"
   ],
   [
    169,
    "        \"Null\": {\"dynamodb:LeadingKeys\": \"false\"}}"
   ],
   [
    170,
    "one_shop.add_to_policy(iam.PolicyStatement(resources=[table.table_arn], conditions=rows, actions=["
   ],
   [
    171,
    "    f\"dynamodb:{a}\" for a in (\"GetItem\", \"Query\", \"PutItem\", \"UpdateItem\", \"DeleteItem\", \"ConditionCheckItem\")]))"
   ]
  ],
  "defs": []
 },
 {
  "id": "audit",
  "title": "Each log entry holds the fingerprint of the last",
  "file": "core/journal.py",
  "from": 59,
  "to": 68,
  "marks": [
   {
    "lines": [
     65,
     65
    ],
    "say": "The new entry takes the fingerprint of the entry before."
   },
   {
    "lines": [
     66,
     66
    ],
    "say": "Then it gets its own, which covers that one too. So a change in the past breaks everything after it."
   }
  ],
  "code": [
   [
    59,
    "def ops(self, tenant: str, chain: str, who: str, what: str, **facts) -> list[Put]:"
   ],
   [
    60,
    "    \"\"\"The writes that add one entry. If another entry gets in first, the"
   ],
   [
    61,
    "    transaction fails with Conflict and the caller tries again.\"\"\""
   ],
   [
    62,
    "    pk = self._pk(tenant, chain)"
   ],
   [
    63,
    "    head = self.table.get(pk, \"HEAD\") or {\"pk\": pk, \"sk\": \"HEAD\", \"seq\": 0, \"hash\": \"\"}"
   ],
   [
    64,
    "    entry = {\"seq\": head[\"seq\"] + 1, \"at\": stamp(), \"who\": who, \"what\": what,"
   ],
   [
    65,
    "             \"facts\": json.dumps(facts, sort_keys=True, default=str), \"prev\": head[\"hash\"]}"
   ],
   [
    66,
    "    entry[\"hash\"] = self._hash(entry)"
   ],
   [
    67,
    "    return [Put({\"pk\": pk, \"sk\": f\"E#{entry['seq']:08d}\", **entry}),"
   ],
   [
    68,
    "            Put({**head, \"seq\": entry[\"seq\"], \"hash\": entry[\"hash\"]})]"
   ]
  ],
  "defs": [
   {
    "name": "Put",
    "file": "core/ports.py",
    "from": 25,
    "to": 27
   },
   {
    "name": "_pk",
    "file": "core/journal.py",
    "from": 51,
    "to": 52
   },
   {
    "name": "get",
    "file": "core/ports.py",
    "from": 45,
    "to": 45
   },
   {
    "name": "stamp",
    "file": "core/clock.py",
    "from": 25,
    "to": 27
   },
   {
    "name": "_hash",
    "file": "core/journal.py",
    "from": 55,
    "to": 57
   }
  ]
 }
];
