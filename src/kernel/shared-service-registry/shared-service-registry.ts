/**
 * Shared service registry — kernel-level service locator.
 * Registers shared services by typed id; no domain/business services.
 */

export type ServiceFactory<T> = () => T;

export interface ServiceDescriptor<T = unknown> {
  readonly id: string;
  readonly factory: ServiceFactory<T>;
  readonly singleton?: boolean;
}

export interface SharedServiceRegistry {
  register<T>(descriptor: ServiceDescriptor<T>): void;
  resolve<T>(id: string): T;
  tryResolve<T>(id: string): T | undefined;
  has(id: string): boolean;
  listIds(): readonly string[];
  unregister(id: string): boolean;
  clear(): void;
}

export function createSharedServiceRegistry(): SharedServiceRegistry {
  const descriptors = new Map<string, ServiceDescriptor>();
  const singletons = new Map<string, unknown>();

  return {
    register(descriptor) {
      if (descriptors.has(descriptor.id)) {
        throw new Error(`Service already registered: ${descriptor.id}`);
      }
      descriptors.set(descriptor.id, descriptor as ServiceDescriptor);
    },

    resolve<T>(id: string): T {
      const descriptor = descriptors.get(id);
      if (!descriptor) {
        throw new Error(`Service not found: ${id}`);
      }
      if (descriptor.singleton !== false) {
        if (!singletons.has(id)) {
          singletons.set(id, descriptor.factory());
        }
        return singletons.get(id) as T;
      }
      return descriptor.factory() as T;
    },

    tryResolve<T>(id: string): T | undefined {
      if (!descriptors.has(id)) {
        return undefined;
      }
      return this.resolve<T>(id);
    },

    has(id) {
      return descriptors.has(id);
    },

    listIds() {
      return Object.freeze([...descriptors.keys()]);
    },

    unregister(id) {
      singletons.delete(id);
      return descriptors.delete(id);
    },

    clear() {
      descriptors.clear();
      singletons.clear();
    },
  };
}
