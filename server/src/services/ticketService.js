import mockData from '../data/mockData.json' with { type: 'json' };

// In-memory ticket storage initialized from mockData
let tickets = [...mockData.initialTickets];
let ticketCounter = 1043;
let timeoutTriggered = false; // For scenario 9: timeout after ticket creation on first call

export const ticketService = {
  getTickets() {
    return tickets;
  },

  getTicketsForUser(user) {
    return tickets.filter((t) => t.user.toLowerCase() === user.toLowerCase());
  },

  getOpenTicket(user, categoryKeyword) {
    const userTickets = this.getTicketsForUser(user);
    return userTickets.find(
      (t) =>
        t.status === 'OPEN' &&
        (!categoryKeyword ||
          t.category.toLowerCase().includes(categoryKeyword.toLowerCase()) ||
          t.summary.toLowerCase().includes(categoryKeyword.toLowerCase()))
    );
  },

  /**
   * Create a ticket with duplicate check and simulated timeout for scenario 9
   */
  async createTicket({ user, category, priority = 'Medium', summary, simulateTimeout = false }) {
    // 1. Duplicate check (Production resilience)
    const existingOpen = this.getOpenTicket(user, category);
    if (existingOpen) {
      return {
        success: false,
        isDuplicate: true,
        existingTicket: existingOpen,
        message: `User already has open ticket ${existingOpen.ticketId} for "${existingOpen.summary}".`
      };
    }

    const ticketId = `INC-${ticketCounter++}`;
    const newTicket = {
      ticketId,
      user,
      category,
      priority,
      summary,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      notes: 'Created via IT Helpdesk Assistant'
    };

    tickets.push(newTicket);

    // Scenario 9 requirement:
    // "For scenario 9 your mock must time out after the ticket is created on the first call."
    if (simulateTimeout && !timeoutTriggered) {
      timeoutTriggered = true;
      const timeoutError = new Error('TICKET_API_TIMEOUT: Ticket creation network timed out after creation.');
      timeoutError.code = 'ETIMEDOUT';
      timeoutError.ticketCreatedInBackground = ticketId;
      throw timeoutError;
    }

    return {
      success: true,
      ticket: newTicket,
      ticketId,
      message: `Ticket ${ticketId} created successfully.`
    };
  },

  resetTimeoutMock() {
    timeoutTriggered = false;
  },

  resetAll() {
    tickets = [...mockData.initialTickets];
    ticketCounter = 1043;
    timeoutTriggered = false;
  }
};
