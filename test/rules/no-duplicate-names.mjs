import RuleTester from '../../lib/testers/rule-tester.js';

import rule from '../../rules/no-duplicate-names.js';

import {
  createModdle,
  readModdle
} from '../../lib/testers/helper.js';

import { stubCJS } from '../helper.mjs';

const {
  __dirname
} = stubCJS(import.meta.url);

const examples = __dirname + '/../../docs/rules/examples';


RuleTester.verify('no-duplicate-names', rule, {
  valid: [
    {
      name: 'gateways, gateway flows and link events',
      moddleElement: readModdle(examples + '/no-duplicate-names-correct.bpmn')
    },
    {
      name: 'missing and blank names',
      moddleElement: createProcess(`
        <bpmn:task id="Task_1" />
        <bpmn:task id="Task_2" />
        <bpmn:task id="Task_3" name="" />
        <bpmn:task id="Task_4" name=" " />
        <bpmn:task id="Task_5" name=" " />
      `)
    },
    {
      name: 'names matching object properties',
      moddleElement: createProcess(`
        <bpmn:task id="Task_1" name="constructor" />
        <bpmn:task id="Task_2" name="toString" />
      `)
    },
    {
      name: 'throwing events, with inline and referenced definition',
      moddleElement: createDefinitions(`
        <bpmn:process id="Process_1">
          <bpmn:intermediateThrowEvent id="Throw_1" name="Notify">
            <bpmn:messageEventDefinition id="Message_1" />
          </bpmn:intermediateThrowEvent>
          <bpmn:endEvent id="End_1" name="Notify">
            <bpmn:messageEventDefinition id="Message_2" />
          </bpmn:endEvent>
          <bpmn:endEvent id="End_2" name="Notify">
            <bpmn:eventDefinitionRef>Signal_1</bpmn:eventDefinitionRef>
          </bpmn:endEvent>
          <bpmn:endEvent id="End_3" name="Notify">
            <bpmn:eventDefinitionRef>Signal_1</bpmn:eventDefinitionRef>
          </bpmn:endEvent>
        </bpmn:process>
        <bpmn:signalEventDefinition id="Signal_1" />
      `)
    },
    {
      name: 'data object references',
      moddleElement: createProcess(`
        <bpmn:dataObject id="DataObject_1" />
        <bpmn:dataObjectReference id="Reference_1" name="Invoice" dataObjectRef="DataObject_1" />
        <bpmn:dataObjectReference id="Reference_2" name="Invoice" dataObjectRef="DataObject_1" />
      `)
    },
    {
      name: 'different processes',
      moddleElement: createDefinitions(`
        <bpmn:process id="Process_1">
          <bpmn:task id="Task_1" name="Review" />
        </bpmn:process>
        <bpmn:process id="Process_2">
          <bpmn:task id="Task_2" name="Review" />
        </bpmn:process>
      `)
    }
  ],
  invalid: [
    {
      name: 'tasks',
      moddleElement: readModdle(examples + '/no-duplicate-names-incorrect.bpmn'),
      report: [
        report('Task_1', 'Review application'),
        report('Task_2', 'Review application')
      ]
    },
    {
      name: 'start and blank end event',
      moddleElement: createProcess(`
        <bpmn:startEvent id="Start_1" name="Element A" />
        <bpmn:endEvent id="End_1" name="Element A" />
      `),
      report: [
        report('Start_1', 'Element A'),
        report('End_1', 'Element A')
      ]
    },
    {
      name: 'multiple names, reported in element order',
      moddleElement: createProcess(`
        <bpmn:task id="Task_1" name="A" />
        <bpmn:task id="Task_2" name="B" />
        <bpmn:userTask id="Task_3" name="A" />
        <bpmn:callActivity id="Task_4" name="B" />
        <bpmn:task id="Task_5" name="A" />
        <bpmn:task id="Task_6" name="C" />
      `),
      report: [
        report('Task_1', 'A'),
        report('Task_2', 'B'),
        report('Task_3', 'A'),
        report('Task_4', 'B'),
        report('Task_5', 'A')
      ]
    },
    {
      name: 'across nested sub-processes',
      moddleElement: createProcess(`
        <bpmn:task id="Task_1" name="Review" />
        <bpmn:subProcess id="SubProcess_1" name="Handle">
          <bpmn:subProcess id="SubProcess_2">
            <bpmn:task id="Task_2" name="Review" />
          </bpmn:subProcess>
        </bpmn:subProcess>
      `),
      report: [
        report('Task_1', 'Review'),
        report('Task_2', 'Review')
      ]
    },
    {
      name: 'names that differ in whitespace',
      moddleElement: createProcess(`
        <bpmn:task id="Task_1" name="Review application" />
        <bpmn:task id="Task_2" name=" Review&#10;application " />
      `),
      report: [
        report('Task_1', 'Review application'),
        report('Task_2', 'Review application')
      ]
    }
  ]
});


// helpers /////////////////

function report(id, name) {
  return {
    id,
    message: `Element name <${ name }> is not unique`,
    path: [ 'name' ]
  };
}

function createProcess(content) {
  return createDefinitions(`<bpmn:process id="Process_1">${ content }</bpmn:process>`);
}

function createDefinitions(content) {
  return createModdle(`
    <bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" targetNamespace="http://bpmn.io/schema/bpmn">
      ${ content }
    </bpmn:definitions>
  `);
}
