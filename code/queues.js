window.CODE = [
 {
  "id": "save",
  "title": "The message and its job are saved together",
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
  "id": "commit",
  "title": "Everything is saved in one step",
  "file": "agents/toolgate.py",
  "from": 328,
  "to": 348,
  "marks": [
   {
    "lines": [
     329,
     329
    ],
    "say": "A \"done\" mark. If the same change comes again, this mark stops it."
   },
   {
    "lines": [
     331,
     331
    ],
    "say": "Only the worker that has the run now may save."
   },
   {
    "lines": [
     337,
     337
    ],
    "say": "The refund, together with the note for the payment queue."
   },
   {
    "lines": [
     345,
     345
    ],
    "say": "The entry in the audit log."
   },
   {
    "lines": [
     348,
     348
    ],
    "say": "<b>One write for all of it.</b> There is never a refund without a payment job, or a change without an audit entry."
   }
  ],
  "code": [
   [
    328,
    "result = f\"DONE: {p.summary}\""
   ],
   [
    329,
    "ops = [Put({\"pk\": idempotency[0], \"sk\": idempotency[1], \"result\": result})]"
   ],
   [
    330,
    "if who:                                      # only the current lease holder may save"
   ],
   [
    331,
    "    ops.append(Check(keys.run(tenant, who.run_id), \"RUN\", {\"epoch\": who.epoch}))"
   ],
   [
    332,
    "if p.order:"
   ],
   [
    333,
    "    ops.append(Put(p.order))"
   ],
   [
    336,
    "if p.money:"
   ],
   [
    337,
    "    ops += self._refund_ops(tenant, user_id, chain, tool, p, idempotency, approval)"
   ],
   [
    345,
    "ops += self.audit.ops(tenant, chain, agent, \"changed\", tool=tool, args=args,"
   ],
   [
    346,
    "                      refund=usd(p.refund_cents), approval=(approval or {}).get(\"id\"))"
   ],
   [
    347,
    "try:"
   ],
   [
    348,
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
    "from": 362,
    "to": 373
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
  "title": "The yes and its job are saved together",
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
  "id": "paid",
  "title": "Paid, chat message and email are saved together",
  "file": "shop/payments.py",
  "from": 86,
  "to": 93,
  "marks": [
   {
    "lines": [
     86,
     86
    ],
    "say": "The refund is marked as paid, so a second copy of the job stops early."
   },
   {
    "lines": [
     89,
     89
    ],
    "say": "The email is only a <b>note</b> for the events queue. It is sent later."
   },
   {
    "lines": [
     93,
     93
    ],
    "say": "All of it in one write: everything is saved, or nothing."
   }
  ],
  "code": [
   [
    86,
    "ops += [Put({**refund, \"status\": \"paid\", \"paid_at\": now()}),"
   ],
   [
    87,
    "        message(tenant, refund[\"conversation_id\"], \"update\", text)]"
   ],
   [
    88,
    "if back > 0:"
   ],
   [
    89,
    "    ops.append(email(tenant, refund[\"conversation_id\"], \"refund\", order=refund[\"order_id\"], amount=usd(back)))"
   ],
   [
    90,
    "if credited:"
   ],
   [
    91,
    "    ops.append(Put(user))"
   ],
   [
    92,
    "try:"
   ],
   [
    93,
    "    return self.table.write(*ops)"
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
    "name": "now",
    "file": "core/clock.py",
    "from": 10,
    "to": 11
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
  "id": "uploaded",
  "title": "The upload and its job are saved together",
  "file": "knowledge/documents.py",
  "from": 113,
  "to": 119,
  "marks": [
   {
    "lines": [
     115,
     115
    ],
    "say": "The page asked twice? Then the second one does nothing."
   },
   {
    "lines": [
     119,
     119
    ],
    "say": "The status and the job for the queue, in one write. The job holds only the shop and the document's ID. The file itself is stored elsewhere."
   }
  ],
  "code": [
   [
    113,
    "def uploaded(self, who: Principal, tenant: str, doc: str) -> None:"
   ],
   [
    114,
    "    d = self._item(tenant, doc)"
   ],
   [
    115,
    "    if d[\"status\"] != \"waiting\":"
   ],
   [
    116,
    "        return                                       # the page asked twice"
   ],
   [
    117,
    "    if not self.files.has(self._original(tenant, d)):"
   ],
   [
    118,
    "        raise NotPossible(\"The file did not arrive. Please try again.\")"
   ],
   [
    119,
    "    self.table.write(Put({**d, \"status\": \"reading\", \"at\": now()}), outbox(\"documents\", {\"tenant\": tenant, \"id\": doc}))"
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
    "name": "_item",
    "file": "knowledge/documents.py",
    "from": 288,
    "to": 291
   },
   {
    "name": "has",
    "file": "core/ports.py",
    "from": 66,
    "to": 66
   },
   {
    "name": "_original",
    "file": "knowledge/documents.py",
    "from": 298,
    "to": 299
   },
   {
    "name": "NotPossible",
    "file": "shop/shop.py",
    "from": 27,
    "to": 28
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
    "name": "now",
    "file": "core/clock.py",
    "from": 10,
    "to": 11
   },
   {
    "name": "outbox",
    "file": "core/journal.py",
    "from": 37,
    "to": 40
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
  "id": "stream",
  "title": "The same on AWS, moments after the save",
  "file": "app/lambdas.py",
  "from": 109,
  "to": 112,
  "marks": [
   {
    "lines": [
     110,
     110
    ],
    "say": "The database calls this code for each new row. Notes for a queue are in the <b>outbox</b>."
   },
   {
    "lines": [
     111,
     111
    ],
    "say": "The note itself says which of the four queues it is for."
   },
   {
    "lines": [
     112,
     112
    ],
    "say": "Deleted only after sending, so no job gets lost."
   }
  ],
  "code": [
   [
    109,
    "item = from_dynamo({k: read(v) for k, v in r[\"dynamodb\"][\"NewImage\"].items()})"
   ],
   [
    110,
    "if item[\"pk\"] == \"OUTBOX\":"
   ],
   [
    111,
    "    s.queue.send(item[\"queue\"], item[\"body\"])"
   ],
   [
    112,
    "    s.table.write(Delete(item[\"pk\"], item[\"sk\"]))"
   ]
  ],
  "defs": [
   {
    "name": "from_dynamo",
    "file": "adapters/aws.py",
    "from": 35,
    "to": 42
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
  "id": "aws",
  "title": "The four queues on AWS",
  "file": "infra/app.py",
  "from": 81,
  "to": 86,
  "marks": [
   {
    "lines": [
     81,
     81
    ],
    "say": "The four queues. The number is how many seconds a taken job stays hidden."
   },
   {
    "lines": [
     82,
     83
    ],
    "say": "Each queue has its own failed queue. It keeps a job for 14 days."
   },
   {
    "lines": [
     84,
     84
    ],
    "say": "The hiding. If the job isn't deleted in this time, it is visible again."
   },
   {
    "lines": [
     85,
     85
    ],
    "say": "Taken five times and still not deleted? Then AWS moves it to the failed queue."
   }
  ],
  "code": [
   [
    81,
    "for q, seconds in ((\"runs\", 360), (\"payments\", 60), (\"events\", 60), (\"documents\", 360)):"
   ],
   [
    82,
    "    dead[q] = sqs.Queue(self, f\"{q}-dead\", queue_name=f\"{NAME}-{q}-dead\", enforce_ssl=True,"
   ],
   [
    83,
    "                        retention_period=Duration.days(14), **gone)"
   ],
   [
    84,
    "    queues[q] = sqs.Queue(self, q, queue_name=f\"{NAME}-{q}\", visibility_timeout=Duration.seconds(seconds),"
   ],
   [
    85,
    "                          dead_letter_queue=sqs.DeadLetterQueue(queue=dead[q], max_receive_count=5),"
   ],
   [
    86,
    "                          enforce_ssl=True, **gone)"
   ]
  ],
  "defs": []
 },
 {
  "id": "workers",
  "title": "How many jobs run at once",
  "file": "infra/app.py",
  "from": 125,
  "to": 128,
  "marks": [
   {
    "lines": [
     125,
     126
    ],
    "say": "Up to 4 chats at the same time, and 2 jobs of every other kind. The rest waits in the queue."
   },
   {
    "lines": [
     127,
     127
    ],
    "say": "Each worker gets one job at a time."
   }
  ],
  "code": [
   [
    125,
    "for q, fn, most in ((\"runs\", runs, 4), (\"payments\", payments, 2), (\"events\", events, 2),"
   ],
   [
    126,
    "                    (\"documents\", documents, 2)):"
   ],
   [
    127,
    "    fn.add_event_source(sources.SqsEventSource(queues[q], batch_size=1, max_concurrency=most,"
   ],
   [
    128,
    "                                               report_batch_item_failures=True))"
   ]
  ],
  "defs": []
 },
 {
  "id": "laptop",
  "title": "The queue on a laptop",
  "file": "adapters/sqlite.py",
  "from": 126,
  "to": 141,
  "marks": [
   {
    "lines": [
     128,
     129
    ],
    "say": "Taken five times already? Then it counts as failed."
   },
   {
    "lines": [
     130,
     131
    ],
    "say": "Take the oldest job that is visible."
   },
   {
    "lines": [
     135,
     136
    ],
    "say": "The job is <b>hidden, not deleted</b>: it becomes visible again after some seconds."
   },
   {
    "lines": [
     141,
     141
    ],
    "say": "Deleted only after the work is done."
   }
  ],
  "code": [
   [
    126,
    "def receive(self, queue):"
   ],
   [
    127,
    "    with self.db.transaction() as c:"
   ],
   [
    128,
    "        c.execute(\"UPDATE queue SET dead=1 WHERE name=? AND dead=0 AND visible<=? \""
   ],
   [
    129,
    "                  \"AND receives>=?\", (queue, now(), self.max_receives))"
   ],
   [
    130,
    "        row = c.execute(\"SELECT id, body, receives FROM queue WHERE name=? AND dead=0 \""
   ],
   [
    131,
    "                        \"AND visible<=? ORDER BY visible LIMIT 1\", (queue, now())).fetchone()"
   ],
   [
    132,
    "        if not row:"
   ],
   [
    133,
    "            return None"
   ],
   [
    134,
    "        receipt = uuid.uuid4().hex"
   ],
   [
    135,
    "        c.execute(\"UPDATE queue SET visible=?, receipt=?, receives=receives+1 WHERE id=?\","
   ],
   [
    136,
    "                  (now() + self.visibility, receipt, row[0]))"
   ],
   [
    137,
    "    return Message(queue, json.loads(row[1]), receipt, row[2] + 1)"
   ],
   [
    138,
    ""
   ],
   [
    139,
    "def ack(self, message):"
   ],
   [
    140,
    "    with self.db.transaction() as c:"
   ],
   [
    141,
    "        c.execute(\"DELETE FROM queue WHERE receipt=?\", (message.receipt,))"
   ]
  ],
  "defs": [
   {
    "name": "transaction",
    "file": "adapters/sqlite.py",
    "from": 49,
    "to": 56
   },
   {
    "name": "now",
    "file": "core/clock.py",
    "from": 10,
    "to": 11
   },
   {
    "name": "Message",
    "file": "core/ports.py",
    "from": 55,
    "to": 59
   }
  ]
 },
 {
  "id": "step",
  "title": "A worker handles one job",
  "file": "app/worker.py",
  "from": 44,
  "to": 54,
  "marks": [
   {
    "lines": [
     47,
     48
    ],
    "say": "Each queue has its own kind of work."
   },
   {
    "lines": [
     51,
     53
    ],
    "say": "An error? Leave without deleting the job, so it comes back."
   },
   {
    "lines": [
     54,
     54
    ],
    "say": "Only here is the job deleted: after the work succeeded."
   }
  ],
  "code": [
   [
    44,
    "m = self.p.storage.queue.receive(queue)"
   ],
   [
    45,
    "if m is None:"
   ],
   [
    46,
    "    return False"
   ],
   [
    47,
    "handler = {\"runs\": self.do_run, \"payments\": self.do_payment, \"events\": self.do_event,"
   ],
   [
    48,
    "           \"documents\": self.do_document}[queue]"
   ],
   [
    49,
    "try:"
   ],
   [
    50,
    "    handler(m.body)"
   ],
   [
    51,
    "except Exception:"
   ],
   [
    52,
    "    log.exception(\"%s message failed (try %s)\", queue, m.receives)"
   ],
   [
    53,
    "    return True"
   ],
   [
    54,
    "self.p.storage.queue.ack(m)"
   ]
  ],
  "defs": [
   {
    "name": "receive",
    "file": "core/ports.py",
    "from": 78,
    "to": 78
   },
   {
    "name": "do_run",
    "file": "app/worker.py",
    "from": 26,
    "to": 27
   },
   {
    "name": "do_payment",
    "file": "app/worker.py",
    "from": 29,
    "to": 30
   },
   {
    "name": "do_event",
    "file": "app/worker.py",
    "from": 32,
    "to": 36
   },
   {
    "name": "do_document",
    "file": "app/worker.py",
    "from": 38,
    "to": 39
   },
   {
    "name": "ack",
    "file": "core/ports.py",
    "from": 79,
    "to": 79
   }
  ]
 },
 {
  "id": "wait",
  "title": "The waiting time grows after each failure",
  "file": "app/lambdas.py",
  "from": 66,
  "to": 78,
  "marks": [
   {
    "lines": [
     71,
     71
    ],
    "say": "The queue counts how often this job was taken."
   },
   {
    "lines": [
     76,
     76
    ],
    "say": "Hidden for 10, 20, 40, then 80 seconds. The other side gets time to recover."
   },
   {
    "lines": [
     77,
     77
    ],
    "say": "Tells AWS: this job isn't done, so don't delete it."
   }
  ],
  "code": [
   [
    66,
    "failed = []"
   ],
   [
    67,
    "for r in event[\"Records\"]:"
   ],
   [
    68,
    "    try:"
   ],
   [
    69,
    "        job(json.loads(r[\"body\"]))"
   ],
   [
    70,
    "    except Exception:"
   ],
   [
    71,
    "        tries = int(r[\"attributes\"][\"ApproximateReceiveCount\"])"
   ],
   [
    72,
    "        log.exception(\"message failed (try %s): %s\", tries, r[\"body\"])"
   ],
   [
    73,
    "        region, account, name = r[\"eventSourceARN\"].split(\":\")[3:]"
   ],
   [
    74,
    "        boto3.client(\"sqs\").change_message_visibility("
   ],
   [
    75,
    "            QueueUrl=f\"https://sqs.{region}.amazonaws.com/{account}/{name}\", ReceiptHandle=r[\"receiptHandle\"],"
   ],
   [
    76,
    "            VisibilityTimeout=5 * 2 ** tries if tries < 5 else 0)"
   ],
   [
    77,
    "        failed.append({\"itemIdentifier\": r[\"messageId\"]})"
   ],
   [
    78,
    "return {\"batchItemFailures\": failed}"
   ]
  ],
  "defs": []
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
  "id": "again",
  "title": "Our own error: the chat goes back at once",
  "file": "agents/engine.py",
  "from": 73,
  "to": 76,
  "marks": [
   {
    "lines": [
     75,
     75
    ],
    "say": "The chat is set back to <b>queued</b> with a new job, so another worker can continue it at once."
   }
  ],
  "code": [
   [
    73,
    "except Exception:"
   ],
   [
    74,
    "    log.exception(\"run %s failed on attempt %s\", run_id, run[\"attempts\"])"
   ],
   [
    75,
    "    self.runs.retry_later(run)"
   ],
   [
    76,
    "    return \"retry\""
   ]
  ],
  "defs": [
   {
    "name": "retry_later",
    "file": "agents/runs.py",
    "from": 147,
    "to": 149
   }
  ]
 },
 {
  "id": "recover",
  "title": "Finding a chat whose worker crashed",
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
  "id": "minute",
  "title": "The timer, once a minute",
  "file": "app/lambdas.py",
  "from": 124,
  "to": 127,
  "marks": [
   {
    "lines": [
     125,
     125
    ],
    "say": "Puts chats of crashed workers back in the queue."
   },
   {
    "lines": [
     126,
     126
    ],
    "say": "Moves approvals without an answer up to the senior approver."
   },
   {
    "lines": [
     127,
     127
    ],
    "say": "Sends notes that were saved but never reached a queue."
   }
  ],
  "code": [
   [
    124,
    "s, cfg = storage(), Settings.from_env()"
   ],
   [
    125,
    "done = {\"recovered\": Runs(s.table, cfg.lease_seconds, cfg.max_attempts).recover(),"
   ],
   [
    126,
    "        \"moved_up\": Approvals(s.table, Audit(s.table)).move_up_late_ones(),"
   ],
   [
    127,
    "        \"sent\": relay(s.table, s.queue)}"
   ]
  ],
  "defs": [
   {
    "name": "storage",
    "file": "app/lambdas.py",
    "from": 42,
    "to": 43
   },
   {
    "name": "Settings",
    "file": "core/config.py",
    "from": 26,
    "to": 26
   },
   {
    "name": "from_env",
    "file": "core/config.py",
    "from": 88,
    "to": 96
   },
   {
    "name": "Runs",
    "file": "agents/runs.py",
    "from": 31,
    "to": 31
   },
   {
    "name": "recover",
    "file": "agents/runs.py",
    "from": 152,
    "to": 163
   },
   {
    "name": "Approvals",
    "file": "shop/approvals.py",
    "from": 35,
    "to": 35
   },
   {
    "name": "Audit",
    "file": "core/journal.py",
    "from": 43,
    "to": 43
   },
   {
    "name": "move_up_late_ones",
    "file": "shop/approvals.py",
    "from": 98,
    "to": 110
   },
   {
    "name": "relay",
    "file": "shop/payments.py",
    "from": 21,
    "to": 28
   }
  ]
 },
 {
  "id": "park",
  "title": "A chat stops after three tries",
  "file": "agents/runs.py",
  "from": 165,
  "to": 173,
  "marks": [
   {
    "lines": [
     167,
     167
    ],
    "say": "<code>claim</code> calls this after three tries. The run is stopped for good."
   },
   {
    "lines": [
     172,
     172
    ],
    "say": "The customer is told the truth."
   },
   {
    "lines": [
     173,
     173
    ],
    "say": "The chat appears in the inbox of the team."
   }
  ],
  "code": [
   [
    165,
    "def _park(self, run: dict) -> None:"
   ],
   [
    166,
    "    \"\"\"Too many failures: stop, tell the customer, call a person.\"\"\""
   ],
   [
    167,
    "    run |= {\"status\": \"parked\"}"
   ],
   [
    168,
    "    with suppress(Conflict):"
   ],
   [
    169,
    "        self.table.write("
   ],
   [
    170,
    "            Put(run), event(run[\"tenant\"], run[\"id\"], \"alarm\", \"Run parked after repeated failures\"),"
   ],
   [
    171,
    "            message(run[\"tenant\"], run[\"conversation_id\"], \"assistant\","
   ],
   [
    172,
    "                    \"Something went wrong on our side. A person will take over from here.\"),"
   ],
   [
    173,
    "            ticket(run[\"tenant\"], run[\"conversation_id\"], run[\"user_id\"], \"run_failed\"))"
   ]
  ],
  "defs": [
   {
    "name": "Conflict",
    "file": "core/ports.py",
    "from": 20,
    "to": 21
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
    "name": "event",
    "file": "core/journal.py",
    "from": 32,
    "to": 34
   },
   {
    "name": "message",
    "file": "core/journal.py",
    "from": 26,
    "to": 29
   },
   {
    "name": "ticket",
    "file": "agents/runs.py",
    "from": 176,
    "to": 180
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
    "from": 305,
    "to": 305
   }
  ]
 },
 {
  "id": "email",
  "title": "One email, even after two tries",
  "file": "integrations/mail.py",
  "from": 81,
  "to": 88,
  "marks": [
   {
    "lines": [
     85,
     85
    ],
    "say": "The job's own number goes along. The email company sends one email for one number."
   },
   {
    "lines": [
     86,
     88
    ],
    "say": "Refused? This error leaves the job in the queue, so it is tried again."
   }
  ],
  "code": [
   [
    81,
    "worked, answer = self.ask({"
   ],
   [
    82,
    "    \"from\": f\"{shop} <{self.sender}>\", \"to\": [self.to], \"subject\": subject,"
   ],
   [
    83,
    "    \"text\": f\"Hello,\\n\\n{text}\\n\\nOpen your chat: {self.site}\\n\\n{shop}\\n\""
   ],
   [
    84,
    "            \"This is a demo shop. Nobody can read replies to this email.\","
   ],
   [
    85,
    "    \"idempotencyKey\": note[\"event_id\"]})"
   ],
   [
    86,
    "if not worked:"
   ],
   [
    87,
    "    log.warning(\"email provider said no: %s\", answer.replace(self.to, \"[email]\")[:300])"
   ],
   [
    88,
    "    raise OutsideDown(\"the email provider refused the email\")"
   ]
  ],
  "defs": [
   {
    "name": "ask",
    "file": "integrations/outside.py",
    "from": 48,
    "to": 62
   },
   {
    "name": "OutsideDown",
    "file": "integrations/outside.py",
    "from": 33,
    "to": 34
   }
  ]
 },
 {
  "id": "document",
  "title": "Reading a document",
  "file": "knowledge/documents.py",
  "from": 190,
  "to": 207,
  "marks": [
   {
    "lines": [
     190,
     190
    ],
    "say": "Deleted or finished already? Then stop. So a second copy of the job does no harm."
   },
   {
    "lines": [
     194,
     195
    ],
    "say": "The reading service is still busy: put a new job in the queue for five seconds later, and stop. Nobody pays for a waiting worker."
   },
   {
    "lines": [
     204,
     206
    ],
    "say": "An error: the queue brings the job back, up to three times."
   },
   {
    "lines": [
     207,
     207
    ],
    "say": "After the fourth try the admin sees this message."
   }
  ],
  "code": [
   [
    190,
    "if not d or d[\"status\"] != \"reading\":"
   ],
   [
    191,
    "    return                                       # deleted, or done before"
   ],
   [
    192,
    "try:"
   ],
   [
    193,
    "    reading = self._reading(tenant, d)"
   ],
   [
    194,
    "    if reading is None:"
   ],
   [
    195,
    "        return self.queue.send(\"documents\", body, delay=5)"
   ],
   [
    196,
    "    self._save(d, **self._learn(tenant, d, reading), status=\"ready\")"
   ],
   [
    197,
    "except Unreadable as e:"
   ],
   [
    198,
    "    return self._save(d, status=\"failed\", note=str(e))"
   ],
   [
    199,
    "except Conflict:"
   ],
   [
    200,
    "    raise"
   ],
   [
    201,
    "except Exception:"
   ],
   [
    202,
    "    log.exception(\"reading %s failed\", doc)"
   ],
   [
    203,
    "    tries = d.get(\"tries\", 0) + 1"
   ],
   [
    204,
    "    if tries < 4:"
   ],
   [
    205,
    "        self._save(d, tries=tries)"
   ],
   [
    206,
    "        raise                                    # the queue brings it back"
   ],
   [
    207,
    "    return self._save(d, status=\"failed\", note=\"Reading failed several times. Please upload the file again later.\")"
   ]
  ],
  "defs": [
   {
    "name": "_reading",
    "file": "knowledge/documents.py",
    "from": 214,
    "to": 222
   },
   {
    "name": "send",
    "file": "core/ports.py",
    "from": 77,
    "to": 77
   },
   {
    "name": "_save",
    "file": "knowledge/documents.py",
    "from": 293,
    "to": 295
   },
   {
    "name": "_learn",
    "file": "knowledge/documents.py",
    "from": 224,
    "to": 224
   },
   {
    "name": "Unreadable",
    "file": "knowledge/reader.py",
    "from": 29,
    "to": 30
   },
   {
    "name": "Conflict",
    "file": "core/ports.py",
    "from": 20,
    "to": 21
   }
  ]
 }
];
