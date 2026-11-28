import { knowledgeBase, mockDirectory } from './dataStore.js';
import { ticketService } from './ticketService.js';

let tickets = [...mockDirectory.initialTickets];
let ticketCounter = 1043;
let timeoutScenarioTriggered = false;

export { ticketService };
