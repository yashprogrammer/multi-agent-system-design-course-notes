window.CODE = [
 {
  "id": "api",
  "title": "The API accepts a message",
  "file": "app/api.py",
  "from": 177,
  "to": 196,
  "marks": [
   {
    "lines": [
     177,
     177
    ],
    "say": "202 means \"accepted\". The answer is not ready yet, and the API doesn't wait for it."
   },
   {
    "lines": [
     178,
     178
    ],
    "say": "<b>who</b> is filled in from the login token before this code runs. It is not part of the message."
   },
   {
    "lines": [
     195,
     195
    ],
    "say": "The only real work here: save the message as a <b>run</b>. No agent is called."
   }
  ],
  "code": [
   [
    177,
    "@app.post(\"/v1/chat\", status_code=202)"
   ],
   [
    178,
    "def chat(body: ChatIn, who: Who, p: P):"
   ],
   [
    179,
    "    conversation = None"
   ],
   [
    180,
    "    if who.role != \"customer\":"
   ],
   [
    181,
    "        raise NotAllowed(\"You are signed in as staff. This chat is for customers.\")"
   ],
   [
    195,
    "    run = p.runs.start(who.tenant, who.user_id, body.message, conversation, body.send_id)"
   ],
   [
    196,
    "    return {\"run_id\": run[\"id\"], \"conversation_id\": run[\"conversation_id\"]}"
   ]
  ],
  "defs": [
   {
    "name": "ChatIn",
    "file": "app/api.py",
    "from": 130,
    "to": 133
   },
   {
    "name": "Who",
    "file": "app/api.py",
    "from": 127,
    "to": 127
   },
   {
    "name": "P",
    "file": "app/api.py",
    "from": 113,
    "to": 113
   },
   {
    "name": "NotAllowed",
    "file": "security/identity.py",
    "from": 19,
    "to": 20
   },
   {
    "name": "start",
    "file": "agents/runs.py",
    "from": 45,
    "to": 69
   }
  ]
 },
 {
  "id": "save",
  "title": "Message and job are saved together",
  "file": "agents/runs.py",
  "from": 56,
  "to": 64,
  "marks": [
   {
    "lines": [
     58,
     58
    ],
    "say": "A run is one message being worked on. It starts as <b>queued</b>."
   },
   {
    "lines": [
     60,
     60
    ],
    "say": "One write for everything below. It all gets saved, or none of it."
   },
   {
    "lines": [
     61,
     61
    ],
    "say": "<b>_queue</b> saves a note: \"this run must be done\". It is only a row in the same table, so it can't get lost on the way."
   }
  ],
  "code": [
   [
    56,
    "run = {\"pk\": keys.run(tenant, run_id), \"sk\": \"RUN\", \"id\": run_id, \"tenant\": tenant,"
   ],
   [
    57,
    "       \"user_id\": user_id, \"conversation_id\": conversation[\"id\"], \"input\": text,"
   ],
   [
    58,
    "       \"status\": \"queued\", \"epoch\": 0, \"attempts\": 0, \"at\": now()}"
   ],
   [
    59,
    "try:"
   ],
   [
    60,
    "    self.table.write("
   ],
   [
    61,
    "        Put(conversation), Put(run), self._queue(run),"
   ],
   [
    62,
    "        Put({\"pk\": keys.user(tenant, user_id), \"sk\": f\"CONV#{conversation['id']}\","
   ],
   [
    63,
    "             \"id\": conversation[\"id\"], \"title\": conversation[\"title\"], \"at\": now()}, force=True),"
   ],
   [
    64,
    "        message(tenant, conversation[\"id\"], \"customer\", text))"
   ]
  ],
  "defs": [
   {
    "name": "run",
    "file": "core/keys.py",
    "from": 22,
    "to": 23
   },
   {
    "name": "now",
    "file": "core/clock.py",
    "from": 10,
    "to": 11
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
    "name": "_queue",
    "file": "agents/runs.py",
    "from": 79,
    "to": 80
   },
   {
    "name": "user",
    "file": "core/keys.py",
    "from": 14,
    "to": 15
   },
   {
    "name": "message",
    "file": "core/journal.py",
    "from": 26,
    "to": 29
   }
  ]
 },
 {
  "id": "outbox",
  "title": "Saved notes go to their queue",
  "file": "shop/payments.py",
  "from": 21,
  "to": 28,
  "marks": [
   {
    "lines": [
     24,
     24
    ],
    "say": "Finds the notes that were saved but not sent. This is the <b>outbox</b>."
   },
   {
    "lines": [
     26,
     26
    ],
    "say": "Sends the job to the right queue."
   },
   {
    "lines": [
     27,
     27
    ],
    "say": "Deletes the note only <b>after</b> sending. A crash in between means the job is sent twice, never zero times. On AWS a database stream does this moments after the save."
   }
  ],
  "code": [
   [
    21,
    "def relay(table: Table, queue: Queue, limit: int = 50) -> int:"
   ],
   [
    22,
    "    \"\"\"Send saved events to their queues. Crash between send and delete? The"
   ],
   [
    23,
    "    event is sent again, and every consumer can handle that.\"\"\""
   ],
   [
    24,
    "    waiting = table.due(\"OUTBOX#unsent\", stamp(), limit)"
   ],
   [
    25,
    "    for e in waiting:"
   ],
   [
    26,
    "        queue.send(e[\"queue\"], e[\"body\"])"
   ],
   [
    27,
    "        table.write(Delete(e[\"pk\"], e[\"sk\"]))"
   ],
   [
    28,
    "    return len(waiting)"
   ]
  ],
  "defs": [
   {
    "name": "Table",
    "file": "core/ports.py",
    "from": 44,
    "to": 51
   },
   {
    "name": "Queue",
    "file": "core/ports.py",
    "from": 74,
    "to": 81
   },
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
    "name": "send",
    "file": "core/ports.py",
    "from": 77,
    "to": 77
   },
   {
    "name": "write",
    "file": "core/ports.py",
    "from": 49,
    "to": 49
   },
   {
    "name": "Delete",
    "file": "core/ports.py",
    "from": 31,
    "to": 33
   }
  ]
 },
 {
  "id": "claim",
  "title": "One worker takes the run",
  "file": "agents/runs.py",
  "from": 96,
  "to": 109,
  "marks": [
   {
    "lines": [
     99,
     100
    ],
    "say": "The queue may deliver a job twice. The second worker sees that it is taken, and stops."
   },
   {
    "lines": [
     104,
     104
    ],
    "say": "The <b>epoch</b> counts who has the run now. An older worker has a lower number, so its writes are refused."
   },
   {
    "lines": [
     105,
     105
    ],
    "say": "The <b>lease</b>: \"this is mine until that time\". A healthy worker keeps extending it."
   }
  ],
  "code": [
   [
    96,
    "def claim(self, tenant: str, run_id: str) -> dict | None:"
   ],
   [
    97,
    "    \"\"\"Take the run, or None if it is not ours to take.\"\"\""
   ],
   [
    98,
    "    run = self.get(tenant, run_id)"
   ],
   [
    99,
    "    if not run or run[\"status\"] != \"queued\":"
   ],
   [
    100,
    "        return None"
   ],
   [
    101,
    "    if run[\"attempts\"] >= self.max_attempts:"
   ],
   [
    102,
    "        self._park(run)"
   ],
   [
    103,
    "        return None"
   ],
   [
    104,
    "    run |= {\"status\": \"running\", \"epoch\": run[\"epoch\"] + 1, \"attempts\": run[\"attempts\"] + 1,"
   ],
   [
    105,
    "            \"gpk\": \"RUNS#leased\", \"gsk\": stamp(now() + self.lease)}"
   ],
   [
    106,
    "    try:"
   ],
   [
    107,
    "        self.table.write(Put(run))"
   ],
   [
    108,
    "        return run"
   ],
   [
    109,
    "    except Conflict:"
   ]
  ],
  "defs": [
   {
    "name": "get",
    "file": "agents/runs.py",
    "from": 75,
    "to": 76
   },
   {
    "name": "_park",
    "file": "agents/runs.py",
    "from": 165,
    "to": 173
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
    "name": "Conflict",
    "file": "core/ports.py",
    "from": 20,
    "to": 21
   }
  ]
 },
 {
  "id": "sort",
  "title": "A check sorts the message",
  "file": "agents/engine.py",
  "from": 92,
  "to": 100,
  "marks": [
   {
    "lines": [
     93,
     93
    ],
    "say": "A small AI model answers one question: what kind of message is this?"
   },
   {
    "lines": [
     94,
     95
    ],
    "say": "An attack is refused at once. No agent works on it."
   },
   {
    "lines": [
     96,
     97
    ],
    "say": "Someone who needs a person gets one at once."
   },
   {
    "lines": [
     98,
     99
    ],
    "say": "A general question takes the short way, without agents."
   },
   {
    "lines": [
     100,
     100
    ],
    "say": "Everything else goes to the team of agents."
   }
  ],
  "code": [
   [
    92,
    "if not started:"
   ],
   [
    93,
    "    kind = self.checks.intake(text)"
   ],
   [
    94,
    "    if kind == \"attack\":"
   ],
   [
    95,
    "        return self._finish(run, REFUSAL, config=config)"
   ],
   [
    96,
    "    if kind == \"person\":"
   ],
   [
    97,
    "        return self._finish(run, TO_PERSON, person=\"intake\", config=config)"
   ],
   [
    98,
    "    if kind == \"faq\":"
   ],
   [
    99,
    "        return self._faq(run, text, config)"
   ],
   [
    100,
    "    step = {\"messages\": [*_unanswered(snapshot), HumanMessage(text, id=run[\"id\"])]}"
   ]
  ],
  "defs": [
   {
    "name": "intake",
    "file": "ai/checks.py",
    "from": 180,
    "to": 181
   },
   {
    "name": "_finish",
    "file": "agents/engine.py",
    "from": 228,
    "to": 248
   },
   {
    "name": "REFUSAL",
    "file": "agents/engine.py",
    "from": 39,
    "to": 39
   },
   {
    "name": "TO_PERSON",
    "file": "agents/engine.py",
    "from": 40,
    "to": 40
   },
   {
    "name": "_faq",
    "file": "agents/engine.py",
    "from": 143,
    "to": 143
   },
   {
    "name": "_unanswered",
    "file": "agents/engine.py",
    "from": 251,
    "to": 257
   }
  ]
 },
 {
  "id": "faq",
  "title": "The short way for general questions",
  "file": "agents/engine.py",
  "from": 149,
  "to": 174,
  "marks": [
   {
    "lines": [
     149,
     151
    ],
    "say": "If this shop answered a question with the same meaning before, that answer is used again."
   },
   {
    "lines": [
     154,
     154
    ],
    "say": "Otherwise: search the shop's help documents."
   },
   {
    "lines": [
     168,
     168
    ],
    "say": "<b>One</b> model call writes the answer from the articles."
   },
   {
    "lines": [
     169,
     170
    ],
    "say": "If the articles don't support the answer, it isn't sent. A person takes over."
   }
  ],
  "code": [
   [
    149,
    "if hit := self.search.cached(tenant, text):"
   ],
   [
    150,
    "    self.table.write(event(tenant, run[\"id\"], \"step\", \"Found a ready answer\", cache=\"hit\"))"
   ],
   [
    151,
    "    return self._finish(run, hit[\"answer\"], config=config, kind=\"faq\", found=hit.get(\"found\", []))"
   ],
   [
    153,
    "questions = self._questions(run, text)"
   ],
   [
    154,
    "hits = {q: self.search.find(tenant, q) for q in questions}"
   ],
   [
    155,
    "known = [q for q in questions if self.checks.evidence(q, hits[q])]"
   ],
   [
    168,
    "reply = str(self.models.model(\"specialist\").invoke([HumanMessage(prompt)], traced(run)).text)"
   ],
   [
    169,
    "if self.checks.answer_unsupported(reply, articles, []):"
   ],
   [
    170,
    "    return self._finish(run, TO_PERSON, person=\"answer_check\", config=config)"
   ],
   [
    171,
    "found = citations.articles(articles)"
   ],
   [
    172,
    "if not missing:"
   ],
   [
    173,
    "    self.search.remember(tenant, text, reply, found)"
   ],
   [
    174,
    "return self._finish(run, reply, config=config, kind=\"faq\", found=found, unsolved=bool(missing))"
   ]
  ],
  "defs": [
   {
    "name": "cached",
    "file": "knowledge/search.py",
    "from": 249,
    "to": 256
   },
   {
    "name": "write",
    "file": "core/ports.py",
    "from": 49,
    "to": 49
   },
   {
    "name": "event",
    "file": "core/journal.py",
    "from": 32,
    "to": 34
   },
   {
    "name": "_finish",
    "file": "agents/engine.py",
    "from": 228,
    "to": 248
   },
   {
    "name": "_questions",
    "file": "agents/engine.py",
    "from": 176,
    "to": 185
   },
   {
    "name": "find",
    "file": "knowledge/search.py",
    "from": 235,
    "to": 246
   },
   {
    "name": "evidence",
    "file": "ai/checks.py",
    "from": 186,
    "to": 191
   },
   {
    "name": "model",
    "file": "ai/models.py",
    "from": 128,
    "to": 130
   },
   {
    "name": "traced",
    "file": "core/tracing.py",
    "from": 40,
    "to": 46
   },
   {
    "name": "answer_unsupported",
    "file": "ai/checks.py",
    "from": 196,
    "to": 202
   },
   {
    "name": "TO_PERSON",
    "file": "agents/engine.py",
    "from": 40,
    "to": 40
   },
   {
    "name": "articles",
    "file": "knowledge/citations.py",
    "from": 16,
    "to": 18
   },
   {
    "name": "remember",
    "file": "knowledge/search.py",
    "from": 258,
    "to": 263
   }
  ]
 },
 {
  "id": "team",
  "title": "The supervisor hands over work",
  "file": "agents/agents.py",
  "from": 278,
  "to": 292,
  "marks": [
   {
    "lines": [
     278,
     278
    ],
    "say": "To the supervisor, each agent is just a tool: ask_order_agent, ask_refund_agent, ask_knowledge_agent."
   },
   {
    "lines": [
     280,
     281
    ],
    "say": "The signed pass is checked, then signed again with the new agent's name. An agent can't pretend to be another one."
   },
   {
    "lines": [
     292,
     292
    ],
    "say": "Only the final report comes back. The supervisor doesn't have to read all the small steps."
   }
  ],
  "code": [
   [
    278,
    "@tool(f\"ask_{name}\", description=TEAM[name])"
   ],
   [
    279,
    "def delegate(request: str, runtime: ToolRuntime[Acting]) -> str:"
   ],
   [
    280,
    "    me = self.identity.open_handoff(runtime.context.handoff)     # checked, then re-signed"
   ],
   [
    281,
    "    acting = Acting(self.identity.sign_handoff(replace(me, agent=name)))"
   ],
   [
    282,
    "    said = next((str(m.content) for m in reversed(runtime.state[\"messages\"])"
   ],
   [
    283,
    "                 if m.type == \"human\"), \"\")"
   ],
   [
    284,
    "    try:"
   ],
   [
    285,
    "        out = self.specialists[name].invoke("
   ],
   [
    286,
    "            {\"messages\": [(\"user\", f\"The customer wrote: {said}\\n\\nYour task: {request}\")]},"
   ],
   [
    287,
    "            context=acting)"
   ],
   [
    292,
    "    return str(out[\"messages\"][-1].text)       # only the report comes back"
   ]
  ],
  "defs": [
   {
    "name": "TEAM",
    "file": "agents/agents.py",
    "from": 41,
    "to": 49
   },
   {
    "name": "Acting",
    "file": "agents/agents.py",
    "from": 35,
    "to": 38
   },
   {
    "name": "open_handoff",
    "file": "security/identity.py",
    "from": 73,
    "to": 74
   },
   {
    "name": "sign_handoff",
    "file": "security/identity.py",
    "from": 70,
    "to": 71
   }
  ]
 },
 {
  "id": "tools",
  "title": "Which agent has which tools",
  "file": "agents/agents.py",
  "from": 228,
  "to": 236,
  "marks": [
   {
    "lines": [
     231,
     231
    ],
    "say": "The supervisor can't touch an order. It can only ask, remember a preference, or call a person."
   },
   {
    "lines": [
     234,
     235
    ],
    "say": "Only the refund agent can cancel, return or exchange an order."
   },
   {
    "lines": [
     236,
     236
    ],
    "say": "The knowledge agent can search the help documents, and nothing else."
   }
  ],
  "code": [
   [
    228,
    "READING = (\"get_my_profile\", \"get_order_details\", \"find_products\", \"get_product_details\","
   ],
   [
    229,
    "           \"track_parcel\", \"calculate\")"
   ],
   [
    230,
    "TOOLSETS = {"
   ],
   [
    231,
    "    \"supervisor\": (\"remember_preference\", \"transfer_to_human\"),"
   ],
   [
    232,
    "    \"order_agent\": (*READING, \"modify_pending_order_items\", \"modify_pending_order_payment\","
   ],
   [
    233,
    "                    \"modify_pending_order_address\", \"modify_user_address\"),"
   ],
   [
    234,
    "    \"refund_agent\": (*READING, \"cancel_pending_order\", \"return_delivered_order_items\","
   ],
   [
    235,
    "                     \"exchange_delivered_order_items\", \"request_refund_approval\"),"
   ],
   [
    236,
    "    \"knowledge_agent\": (\"search_help\",),"
   ]
  ],
  "defs": []
 },
 {
  "id": "models",
  "title": "If one AI model fails",
  "file": "ai/models.py",
  "from": 157,
  "to": 181,
  "marks": [
   {
    "lines": [
     157,
     157
    ],
    "say": "The list of models: the main one first, then the backup."
   },
   {
    "lines": [
     158,
     160
    ],
    "say": "A model that failed three times in a row is skipped for 30 seconds."
   },
   {
    "lines": [
     167,
     171
    ],
    "say": "It failed? Try the next model. The customer notices nothing."
   },
   {
    "lines": [
     181,
     181
    ],
    "say": "All of them failed: the chat goes to a person."
   }
  ],
  "code": [
   [
    157,
    "for name in self.routes[route].pick(who.conversation_id):"
   ],
   [
    158,
    "    if self.breaker.open(name):"
   ],
   [
    159,
    "        errors.append(f\"{name}: paused\")"
   ],
   [
    160,
    "        continue"
   ],
   [
    161,
    "    start = time.monotonic()"
   ],
   [
    162,
    "    try:"
   ],
   [
    163,
    "        model = self._get(name)"
   ],
   [
    164,
    "        if bound:"
   ],
   [
    165,
    "            model = model.bind_tools(**bound)"
   ],
   [
    166,
    "        reply = model.invoke(messages, **kw)"
   ],
   [
    167,
    "    except Exception as e:  # noqa: BLE001 - try the next model"
   ],
   [
    168,
    "        log.warning(\"model %s failed: %s\", name, e)"
   ],
   [
    169,
    "        self.breaker.record(name, False)"
   ],
   [
    170,
    "        errors.append(f\"{name}: {type(e).__name__}\")"
   ],
   [
    171,
    "        continue"
   ],
   [
    172,
    "    self.breaker.record(name, True)"
   ],
   [
    176,
    "               usage.get(\"output_tokens\") or 0)"
   ],
   [
    177,
    "    if who.tenant in TENANTS and TENANTS[who.tenant].evaluation:"
   ],
   [
    178,
    "        self._keep(who, messages)"
   ],
   [
    179,
    "    return reply.model_copy(update={"
   ],
   [
    180,
    "        \"content\": plain(reply.content), \"tool_calls\": plain(reply.tool_calls)})"
   ],
   [
    181,
    "raise NoModel(\"; \".join(errors))"
   ]
  ],
  "defs": [
   {
    "name": "pick",
    "file": "ai/models.py",
    "from": 68,
    "to": 72
   },
   {
    "name": "open",
    "file": "ai/models.py",
    "from": 82,
    "to": 83
   },
   {
    "name": "_get",
    "file": "ai/models.py",
    "from": 132,
    "to": 135
   },
   {
    "name": "record",
    "file": "ai/models.py",
    "from": 85,
    "to": 88
   },
   {
    "name": "TENANTS",
    "file": "core/tenants.py",
    "from": 33,
    "to": 37
   },
   {
    "name": "_keep",
    "file": "ai/models.py",
    "from": 193,
    "to": 199
   },
   {
    "name": "plain",
    "file": "core/text.py",
    "from": 10,
    "to": 17
   },
   {
    "name": "NoModel",
    "file": "ai/models.py",
    "from": 58,
    "to": 59
   }
  ]
 },
 {
  "id": "gate",
  "title": "The tool gate decides",
  "file": "agents/toolgate.py",
  "from": 232,
  "to": 252,
  "marks": [
   {
    "lines": [
     235,
     236
    ],
    "say": "Was this change already made before a crash? Then return the old result."
   },
   {
    "lines": [
     238,
     238
    ],
    "say": "Ask the <b>rules</b>, with facts from the database, not from the agent."
   },
   {
    "lines": [
     239,
     240
    ],
    "say": "Above the limit: a person must decide."
   },
   {
    "lines": [
     243,
     243
    ],
    "say": "An AI check looks for a risky change. It can stop a change, but never allow one."
   },
   {
    "lines": [
     248,
     248
    ],
    "say": "The customer sees the exact change and must say yes."
   },
   {
    "lines": [
     251,
     251
    ],
    "say": "Only now does anything change."
   }
  ],
  "code": [
   [
    232,
    "def _change(self, who: Handoff, tool: str, args: dict, confirm: Confirm, vault: Vault) -> str:"
   ],
   [
    233,
    "    pk = keys.run(who.tenant, who.run_id)"
   ],
   [
    234,
    "    done_key = f\"DONE#{keys.digest(tool, args)}\""
   ],
   [
    235,
    "    if done := self.table.get(pk, done_key):"
   ],
   [
    236,
    "        return done[\"result\"]                        # this step ran before a crash"
   ],
   [
    237,
    "    p, order = self._plan(who, tool, args)"
   ],
   [
    238,
    "    ruling = self._allowed(who, tool, **self._facts(who, order, p))"
   ],
   [
    239,
    "    if ruling.needs_person:"
   ],
   [
    240,
    "        return self._propose(who, tool, args, p, ruling.reason)"
   ],
   [
    241,
    "    if not ruling.allowed:"
   ],
   [
    242,
    "        return self._refuse(who, tool, args, ruling)"
   ],
   [
    243,
    "    if self._risky(who, p, vault):"
   ],
   [
    248,
    "    if refusal := self._ask_customer(who, p, confirm):"
   ],
   [
    249,
    "        return refusal"
   ],
   [
    250,
    "    try:"
   ],
   [
    251,
    "        return self.commit(tool, args, tenant=who.tenant, user_id=who.user_id, agent=who.agent,"
   ],
   [
    252,
    "                           chain=who.conversation_id, idempotency=(pk, done_key), who=who)"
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
    "name": "Confirm",
    "file": "agents/toolgate.py",
    "from": 59,
    "to": 59
   },
   {
    "name": "Vault",
    "file": "security/privacy.py",
    "from": 45,
    "to": 45
   },
   {
    "name": "run",
    "file": "core/keys.py",
    "from": 22,
    "to": 23
   },
   {
    "name": "digest",
    "file": "core/keys.py",
    "from": 46,
    "to": 49
   },
   {
    "name": "get",
    "file": "core/ports.py",
    "from": 45,
    "to": 45
   },
   {
    "name": "_plan",
    "file": "agents/toolgate.py",
    "from": 256,
    "to": 258
   },
   {
    "name": "_allowed",
    "file": "agents/toolgate.py",
    "from": 122,
    "to": 126
   },
   {
    "name": "_facts",
    "file": "agents/toolgate.py",
    "from": 266,
    "to": 271
   },
   {
    "name": "needs_person",
    "file": "security/gate.py",
    "from": 55,
    "to": 56
   },
   {
    "name": "_propose",
    "file": "agents/toolgate.py",
    "from": 377,
    "to": 386
   },
   {
    "name": "_refuse",
    "file": "agents/toolgate.py",
    "from": 128,
    "to": 132
   },
   {
    "name": "_risky",
    "file": "agents/toolgate.py",
    "from": 279,
    "to": 286
   },
   {
    "name": "_ask_customer",
    "file": "agents/toolgate.py",
    "from": 291,
    "to": 304
   },
   {
    "name": "commit",
    "file": "agents/toolgate.py",
    "from": 306,
    "to": 306
   }
  ]
 },
 {
  "id": "pause",
  "title": "Waiting without a server",
  "file": "agents/engine.py",
  "from": 134,
  "to": 141,
  "marks": [
   {
    "lines": [
     138,
     138
    ],
    "say": "The question is saved as a message, so the customer sees it in the chat."
   },
   {
    "lines": [
     140,
     140
    ],
    "say": "The run now waits <b>in the database</b>."
   },
   {
    "lines": [
     141,
     141
    ],
    "say": "The worker is free and helps the next customer. The yes can come a minute or a day later."
   }
  ],
  "code": [
   [
    134,
    "def _wait(self, run: dict, question) -> str:"
   ],
   [
    135,
    "    \"\"\"Save the question and free the worker. The answer may take a day.\"\"\""
   ],
   [
    136,
    "    saved = self.table.get(keys.run(run[\"tenant\"], run[\"id\"]), f\"QUESTION#{question.value['plan']}\")"
   ],
   [
    137,
    "    ask = {k: saved[k] for k in (\"summary\", \"facts\", \"plan\")} | {\"interrupt\": question.id}"
   ],
   [
    138,
    "    self.runs.update(run, message(run[\"tenant\"], run[\"conversation_id\"], \"assistant\","
   ],
   [
    139,
    "                                  f\"{ask['summary']} Shall I go ahead?\", question=ask[\"facts\"]),"
   ],
   [
    140,
    "                     status=\"waiting_confirmation\", question=ask)"
   ],
   [
    141,
    "    return \"waiting_confirmation\""
   ]
  ],
  "defs": [
   {
    "name": "get",
    "file": "core/ports.py",
    "from": 45,
    "to": 45
   },
   {
    "name": "run",
    "file": "core/keys.py",
    "from": 22,
    "to": 23
   },
   {
    "name": "update",
    "file": "agents/runs.py",
    "from": 112,
    "to": 126
   },
   {
    "name": "message",
    "file": "core/journal.py",
    "from": 26,
    "to": 29
   }
  ]
 },
 {
  "id": "commit",
  "title": "Everything is saved in one step",
  "file": "agents/toolgate.py",
  "from": 329,
  "to": 349,
  "marks": [
   {
    "lines": [
     330,
     330
    ],
    "say": "A \"done\" mark. If the same change comes again, this mark stops it."
   },
   {
    "lines": [
     332,
     332
    ],
    "say": "Only the worker that has the run now may save."
   },
   {
    "lines": [
     338,
     338
    ],
    "say": "The refund, together with the note for the payment queue."
   },
   {
    "lines": [
     346,
     346
    ],
    "say": "The entry in the audit log."
   },
   {
    "lines": [
     349,
     349
    ],
    "say": "<b>One write for all of it.</b> There is never a refund without a payment job, or a change without an audit entry."
   }
  ],
  "code": [
   [
    329,
    "result = f\"DONE: {p.summary}\""
   ],
   [
    330,
    "ops = [Put({\"pk\": idempotency[0], \"sk\": idempotency[1], \"result\": result})]"
   ],
   [
    331,
    "if who:                                      # only the current lease holder may save"
   ],
   [
    332,
    "    ops.append(Check(keys.run(tenant, who.run_id), \"RUN\", {\"epoch\": who.epoch}))"
   ],
   [
    333,
    "if p.order:"
   ],
   [
    334,
    "    ops.append(Put(p.order))"
   ],
   [
    337,
    "if p.money:"
   ],
   [
    338,
    "    ops += self._refund_ops(tenant, user_id, chain, tool, p, idempotency, approval)"
   ],
   [
    346,
    "ops += self.audit.ops(tenant, chain, agent, \"changed\", tool=tool, args=args,"
   ],
   [
    347,
    "                      refund=usd(p.refund_cents), approval=(approval or {}).get(\"id\"))"
   ],
   [
    348,
    "try:"
   ],
   [
    349,
    "    self.table.write(*ops)"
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
    "name": "Check",
    "file": "core/ports.py",
    "from": 37,
    "to": 41
   },
   {
    "name": "run",
    "file": "core/keys.py",
    "from": 22,
    "to": 23
   },
   {
    "name": "_refund_ops",
    "file": "agents/toolgate.py",
    "from": 363,
    "to": 374
   },
   {
    "name": "ops",
    "file": "core/journal.py",
    "from": 59,
    "to": 68
   },
   {
    "name": "usd",
    "file": "shop/shop.py",
    "from": 46,
    "to": 47
   },
   {
    "name": "write",
    "file": "core/ports.py",
    "from": 49,
    "to": 49
   }
  ]
 },
 {
  "id": "approve",
  "title": "A person says yes",
  "file": "shop/approvals.py",
  "from": 62,
  "to": 73,
  "marks": [
   {
    "lines": [
     63,
     63
    ],
    "say": "Who decided is kept for good."
   },
   {
    "lines": [
     68,
     68
    ],
    "say": "A yes adds a job: \"carry this out\". The click itself doesn't move money."
   },
   {
    "lines": [
     73,
     73
    ],
    "say": "Decision and job are saved together, so an approved refund can't be forgotten."
   }
  ],
  "code": [
   [
    62,
    "a = {k: v for k, v in a.items() if k not in (\"gpk\", \"gsk\")}"
   ],
   [
    63,
    "a |= {\"status\": \"approved\" if approve else \"rejected\", \"decided_by\": who.user_id,"
   ],
   [
    64,
    "      \"decided_at\": now(), \"reason\": reason}"
   ],
   [
    65,
    "ops = [Put(a), *self.audit.ops(who.tenant, a[\"conversation_id\"], who.user_id,"
   ],
   [
    66,
    "                               a[\"status\"], approval=approval_id, reason=reason)]"
   ],
   [
    67,
    "if approve:"
   ],
   [
    68,
    "    ops.append(outbox(\"events\", {\"type\": \"approved\", \"tenant\": who.tenant, \"id\": approval_id}))"
   ],
   [
    69,
    "else:"
   ],
   [
    70,
    "    ops += [message(who.tenant, a[\"conversation_id\"], \"update\", f\"Your request was not approved. Reason: {reason}\"),"
   ],
   [
    71,
    "            email(who.tenant, a[\"conversation_id\"], \"rejected\")]"
   ],
   [
    72,
    "try:"
   ],
   [
    73,
    "    self.table.write(*ops)"
   ]
  ],
  "defs": [
   {
    "name": "now",
    "file": "core/clock.py",
    "from": 10,
    "to": 11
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
    "name": "outbox",
    "file": "core/journal.py",
    "from": 37,
    "to": 40
   },
   {
    "name": "message",
    "file": "core/journal.py",
    "from": 26,
    "to": 29
   },
   {
    "name": "email",
    "file": "integrations/mail.py",
    "from": 50,
    "to": 54
   },
   {
    "name": "write",
    "file": "core/ports.py",
    "from": 49,
    "to": 49
   }
  ]
 },
 {
  "id": "carry-out",
  "title": "The approved change is made",
  "file": "shop/approvals.py",
  "from": 78,
  "to": 87,
  "marks": [
   {
    "lines": [
     82,
     83
    ],
    "say": "Already done, or rejected? Then stop."
   },
   {
    "lines": [
     85,
     85
    ],
    "say": "The <b>same</b> commit as every other change, so the rules are checked once more with fresh data."
   },
   {
    "lines": [
     87,
     87
    ],
    "say": "One approval can be carried out only once."
   }
  ],
  "code": [
   [
    78,
    "def carry_out(self, gate, tenant: str, approval_id: str) -> None:"
   ],
   [
    79,
    "    \"\"\"Runs from the queue after a yes. Safe to run twice.\"\"\""
   ],
   [
    80,
    "    pk, sk = keys.shop(tenant), f\"APPROVAL#{approval_id}\""
   ],
   [
    81,
    "    a = self.table.get(pk, sk)"
   ],
   [
    82,
    "    if a[\"status\"] != \"approved\":"
   ],
   [
    83,
    "        return"
   ],
   [
    84,
    "    try:"
   ],
   [
    85,
    "        gate.commit(a[\"tool\"], a[\"args\"], tenant=tenant, user_id=a[\"requested_by\"],"
   ],
   [
    86,
    "                    agent=a[\"agent\"], chain=a[\"conversation_id\"],"
   ],
   [
    87,
    "                    idempotency=(pk, f\"DONE#{approval_id}\"), approval=a)"
   ]
  ],
  "defs": [
   {
    "name": "shop",
    "file": "core/keys.py",
    "from": 10,
    "to": 11
   },
   {
    "name": "get",
    "file": "core/ports.py",
    "from": 45,
    "to": 45
   },
   {
    "name": "commit",
    "file": "agents/toolgate.py",
    "from": 306,
    "to": 306
   }
  ]
 },
 {
  "id": "pay",
  "title": "The money moves once",
  "file": "shop/payments.py",
  "from": 62,
  "to": 69,
  "marks": [
   {
    "lines": [
     65,
     66
    ],
    "say": "Already paid? Then there is nothing to do."
   },
   {
    "lines": [
     69,
     69
    ],
    "say": "The payment number is built from the refund's own ID, so a second try has the <b>same number</b>. The bank knows it and pays once."
   }
  ],
  "code": [
   [
    62,
    "def handle(self, body: dict) -> None:"
   ],
   [
    63,
    "    tenant, sk = body[\"tenant\"], f\"REFUND#{body['refund_id']}\""
   ],
   [
    64,
    "    refund = self.table.get(keys.shop(tenant), sk)"
   ],
   [
    65,
    "    if refund[\"status\"] == \"paid\":"
   ],
   [
    66,
    "        return"
   ],
   [
    67,
    "    for i, m in enumerate(refund[\"money\"]):"
   ],
   [
    68,
    "        if not m[\"done\"] and not m[\"method\"].startswith(\"gift_card\"):"
   ],
   [
    69,
    "            self.provider.move(f\"{refund['id']}-{i}\", m[\"method\"], m[\"cents\"])"
   ]
  ],
  "defs": [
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
    "name": "move",
    "file": "shop/payments.py",
    "from": 35,
    "to": 35
   }
  ]
 },
 {
  "id": "answer-check",
  "title": "The reply is checked before it is sent",
  "file": "agents/engine.py",
  "from": 113,
  "to": 123,
  "marks": [
   {
    "lines": [
     113,
     113
    ],
    "say": "Collects what the tools really returned."
   },
   {
    "lines": [
     114,
     114
    ],
    "say": "Compares the reply with it. Plain code checks the numbers, then an AI check reads the rest."
   },
   {
    "lines": [
     119,
     119
    ],
    "say": "Not supported? The agents get one more try."
   },
   {
    "lines": [
     122,
     122
    ],
    "say": "Still wrong: it is never sent, and a person takes over."
   }
  ],
  "code": [
   [
    113,
    "evidence, actions = self._evidence(run)"
   ],
   [
    114,
    "if self.checks.answer_unsupported(reply, evidence, actions):"
   ],
   [
    115,
    "    bad = \", \".join(sorted(wrong_numbers(reply, evidence, actions)))"
   ],
   [
    116,
    "    redo = HumanMessage(\"[The last reply was not sent, because it had claims the tools do not support\""
   ],
   [
    117,
    "                        + (f\": the numbers {bad}\" if bad else \"\") +"
   ],
   [
    118,
    "                        \". Write it again using only facts from the agents' reports.]\")"
   ],
   [
    119,
    "    reply = self._run_team({\"messages\": [redo]}, config, context, snapshot)"
   ],
   [
    120,
    "    evidence, actions = self._evidence(run)"
   ],
   [
    121,
    "    if not isinstance(reply, str) or self.checks.answer_unsupported(reply, evidence, actions):"
   ],
   [
    122,
    "        return self._finish(run, TO_PERSON, person=\"answer_check\")"
   ],
   [
    123,
    "return self._finish(run, reply)"
   ]
  ],
  "defs": [
   {
    "name": "_evidence",
    "file": "agents/engine.py",
    "from": 209,
    "to": 217
   },
   {
    "name": "answer_unsupported",
    "file": "ai/checks.py",
    "from": 196,
    "to": 202
   },
   {
    "name": "wrong_numbers",
    "file": "ai/checks.py",
    "from": 222,
    "to": 232
   },
   {
    "name": "_run_team",
    "file": "agents/engine.py",
    "from": 125,
    "to": 132
   },
   {
    "name": "_finish",
    "file": "agents/engine.py",
    "from": 228,
    "to": 248
   },
   {
    "name": "TO_PERSON",
    "file": "agents/engine.py",
    "from": 40,
    "to": 40
   }
  ]
 },
 {
  "id": "recover",
  "title": "Finding work that was left behind",
  "file": "agents/runs.py",
  "from": 152,
  "to": 163,
  "marks": [
   {
    "lines": [
     154,
     154
    ],
    "say": "Finds every run whose lease ran out. Its worker stopped answering."
   },
   {
    "lines": [
     159,
     159
    ],
    "say": "Puts it back in the queue, so another worker takes it."
   },
   {
    "lines": [
     161,
     162
    ],
    "say": "The first worker was alive after all? Then leave the run alone."
   }
  ],
  "code": [
   [
    152,
    "def recover(self) -> int:"
   ],
   [
    153,
    "    \"\"\"Find runs whose worker went silent and queue them again.\"\"\""
   ],
   [
    154,
    "    expired = self.table.due(\"RUNS#leased\", stamp())"
   ],
   [
    155,
    "    for run in expired:"
   ],
   [
    156,
    "        run = {k: v for k, v in run.items() if k not in (\"gpk\", \"gsk\")}"
   ],
   [
    157,
    "        try:"
   ],
   [
    158,
    "            self.table.write("
   ],
   [
    159,
    "                Put({**run, \"status\": \"queued\"}), self._queue(run),"
   ],
   [
    160,
    "                event(run[\"tenant\"], run[\"id\"], \"step\", \"Picking up where we left off\"))"
   ],
   [
    161,
    "        except Conflict:"
   ],
   [
    162,
    "            continue                                  # it was renewed or finished"
   ],
   [
    163,
    "    return len(expired)"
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
    "name": "_queue",
    "file": "agents/runs.py",
    "from": 79,
    "to": 80
   },
   {
    "name": "event",
    "file": "core/journal.py",
    "from": 32,
    "to": 34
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
  "id": "checkpoint",
  "title": "The agents save after every step",
  "file": "agents/engine.py",
  "from": 125,
  "to": 131,
  "marks": [
   {
    "lines": [
     127,
     127
    ],
    "say": "After a crash there may be nothing left to do. Then the saved reply is used."
   },
   {
    "lines": [
     129,
     129
    ],
    "say": "<b>sync</b>: LangGraph saves a step before the next one begins. So a crash loses one step at most."
   }
  ],
  "code": [
   [
    125,
    "def _run_team(self, step, config, context, snapshot):"
   ],
   [
    126,
    "    \"\"\"Returns the reply, or the open question if the team needs a yes.\"\"\""
   ],
   [
    127,
    "    if step is None and not snapshot.next:          # finished before the crash"
   ],
   [
    128,
    "        return str(snapshot.values[\"messages\"][-1].text)"
   ],
   [
    129,
    "    out = self.team.supervisor.invoke(step, config, context=context, durability=\"sync\")"
   ],
   [
    130,
    "    if waiting := self.team.supervisor.get_state(config).interrupts:"
   ],
   [
    131,
    "        return waiting[0]"
   ]
  ],
  "defs": []
 }
];
