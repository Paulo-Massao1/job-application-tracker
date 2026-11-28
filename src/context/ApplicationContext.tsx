import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Application, ApplicationFormValues } from "../schemas/applicationSchema";
import { loadApplications, saveApplications } from "../storage/asyncStorage";

type ApplicationContextValue = {
  /** Every saved application, in the order they were stored. */
  applications: Application[];
  /** True until the first read from AsyncStorage has finished. */
  isLoading: boolean;
  addApplication: (values: ApplicationFormValues) => void;
  updateApplication: (id: string, values: ApplicationFormValues) => void;
  removeApplication: (id: string) => void;
  /** Finds one application by id, or undefined when it is not there. */
  getApplication: (id: string) => Application | undefined;
};

const ApplicationContext = createContext<ApplicationContextValue | null>(null);

export function ApplicationProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Blocks the save effect until the stored list has been loaded,
  // so a first launch cannot overwrite saved data with an empty array.
  const hasLoaded = useRef(false);

  // Load once, on mount.
  useEffect(() => {
    let isActive = true;

    loadApplications().then((stored) => {
      if (!isActive) return;
      setApplications(stored);
      hasLoaded.current = true;
      setIsLoading(false);
    });

    return () => {
      isActive = false;
    };
  }, []);

  // Save after every change to the list.
  useEffect(() => {
    if (!hasLoaded.current) return;
    void saveApplications(applications);
  }, [applications]);

  const addApplication = useCallback((values: ApplicationFormValues) => {
    const application: Application = { ...values, id: Date.now().toString() };
    setApplications((current) => [...current, application]);
  }, []);

  const updateApplication = useCallback((id: string, values: ApplicationFormValues) => {
    // Replaces the matching entry in place, so editing never creates a duplicate.
    setApplications((current) =>
      current.map((application) =>
        application.id === id ? { ...values, id } : application
      )
    );
  }, []);

  const removeApplication = useCallback((id: string) => {
    setApplications((current) => current.filter((application) => application.id !== id));
  }, []);

  const getApplication = useCallback(
    (id: string) => applications.find((application) => application.id === id),
    [applications]
  );

  const value = useMemo<ApplicationContextValue>(
    () => ({
      applications,
      isLoading,
      addApplication,
      updateApplication,
      removeApplication,
      getApplication,
    }),
    [applications, isLoading, addApplication, updateApplication, removeApplication, getApplication]
  );

  return <ApplicationContext.Provider value={value}>{children}</ApplicationContext.Provider>;
}

/** Reads the shared application list. Must be used inside ApplicationProvider. */
export function useApplications(): ApplicationContextValue {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error("useApplications must be used inside an ApplicationProvider.");
  }
  return context;
}
