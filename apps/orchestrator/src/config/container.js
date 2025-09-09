/**
 * Dependency Injection Container
 * Holds initialized service instances for the application
 */
class DIContainer {
  constructor() {
    this.services = new Map();
    this.controllers = new Map();
  }

  setService(name, service) {
    this.services.set(name, service);
  }

  getService(name) {
    return this.services.get(name);
  }

  setController(name, controller) {
    this.controllers.set(name, controller);
  }

  getController(name) {
    return this.controllers.get(name);
  }

  getAllControllers() {
    return this.controllers;
  }
}

// Global container instance
export const container = new DIContainer();
