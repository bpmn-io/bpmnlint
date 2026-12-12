const {
  is
} = require('bpmnlint-utils');

const {
  annotateRule
} = require('./helper');


/**
 * A rule that verifies that activities and events have
 * a unique name within a process, including its sub-processes.
 *
 * Ignores elements that commonly share a name:
 *
 *   * gateways, as the same decision may be taken repeatedly
 *   * events that throw, i.e. multiple link throw events
 *     targeting the same link catch event
 *   * elements that are not flow nodes, i.e. sequence flows
 *
 * @type { import('../lib/types.js').RuleFactory }
 */
module.exports = function() {

  function check(node, reporter) {

    if (!is(node, 'bpmn:Process')) {
      return;
    }

    const elements = collectFlowElements(node).filter(
      element => isNameUnique(element) && getName(element)
    );

    const counts = new Map();

    for (const element of elements) {
      const name = getName(element);

      counts.set(name, (counts.get(name) || 0) + 1);
    }

    for (const element of elements) {
      const name = getName(element);

      if (counts.get(name) > 1) {
        reporter.report(element.id, `Element name <${ name }> is not unique`, [ 'name' ]);
      }
    }
  }

  return annotateRule('no-duplicate-names', {
    check
  });

};


// helpers /////////////////

function collectFlowElements(container) {
  return (container.flowElements || []).flatMap(
    element => [ element, ...collectFlowElements(element) ]
  );
}

/**
 * Return true if the given element is expected to have a unique name.
 */
function isNameUnique(element) {
  return is(element, 'bpmn:FlowNode') && !is(element, 'bpmn:Gateway') && !isThrowing(element);
}

function isThrowing(element) {
  return is(element, 'bpmn:ThrowEvent') && [
    ...element.get('eventDefinitions'),
    ...element.get('eventDefinitionRef')
  ].length > 0;
}

/**
 * Return the element name, ignoring differences in whitespace,
 * i.e. line breaks added for layout purposes.
 */
function getName(element) {
  return (element.name || '').trim().replace(/\s+/g, ' ');
}
