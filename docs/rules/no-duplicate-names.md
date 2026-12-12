# No Duplicate Names (no-duplicate-names)

Checks that activities and events have a unique name within a process, including its sub-processes. Elements that share a name are hard to tell apart, for example when talking about the process or in reports.

Some elements commonly share a name and are ignored:

* Gateways, and sequence flows
* Events that throw, for example multiple link throw events that target the same link catch event

Names that only differ in whitespace, such as line breaks, are considered duplicates. Elements in different processes, for example in different pools, may share a name.

This rule is not part of the `recommended` configuration. Enable it in your `.bpmnlintrc`:

```json
{
  "rules": {
    "no-duplicate-names": "error"
  }
}
```


Example of __incorrect__ usage for this rule:

![Incorrect usage example](./examples/no-duplicate-names-incorrect.png)

Cf. [`no-duplicate-names-incorrect.bpmn`](./examples/no-duplicate-names-incorrect.bpmn).


Example of __correct__ usage for this rule:

![Correct usage example](./examples/no-duplicate-names-correct.png)

Cf. [`no-duplicate-names-correct.bpmn`](./examples/no-duplicate-names-correct.bpmn).
