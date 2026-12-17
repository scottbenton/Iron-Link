import {
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * Shows changes at once and saves them a moment after the last one, and
 * when the component leaves. A new saved value shows once every value this
 * field sent has come back, so a save that arrives after a newer change
 * never replaces it. A saved value that matches none of them counts as the
 * oldest one's arrival (a value the save normalised, or someone else's).
 */
export function useDebouncedSync<State>(
  persistChanges: ((state: State) => void) | undefined,
  initialState: State,
  delay = 2000,
): [State, (value: SetStateAction<State>) => void] {
  const [state, setState] = useState<State>(initialState);
  const stateRef = useRef<State>(state);

  const lastUpdateState = useRef<State>(initialState);
  const seenInitialState = useRef<State>(initialState);
  // Values sent whose saved value has not arrived yet, oldest first.
  const unconfirmed = useRef<State[]>([]);

  useEffect(() => {
    if (!Object.is(initialState, seenInitialState.current)) {
      seenInitialState.current = initialState;
      const arrived = unconfirmed.current.findIndex((sent) =>
        Object.is(sent, initialState),
      );
      unconfirmed.current = unconfirmed.current.slice(
        arrived === -1 ? 1 : arrived + 1,
      );
      if (unconfirmed.current.length === 0) {
        setState(initialState);
        stateRef.current = initialState;
        lastUpdateState.current = initialState;
      }
    }

    return () => {
      if (stateRef.current !== lastUpdateState.current) {
        persistChanges?.(stateRef.current);
        lastUpdateState.current = stateRef.current;
        unconfirmed.current.push(stateRef.current);
      }
    };
  }, [initialState, persistChanges]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (
        (state !== undefined || state !== null) &&
        state !== lastUpdateState.current
      ) {
        lastUpdateState.current = state;
        unconfirmed.current.push(state);
        persistChanges?.(state);
      }
    }, delay);

    return () => {
      clearTimeout(timeout);
    };
  }, [state, delay, persistChanges]);

  const setStateCallback = useCallback((newState: SetStateAction<State>) => {
    if (typeof newState === "function") {
      setState((prevState) => {
        const newStateValue = (newState as (prevState: State) => State)(
          prevState,
        );
        stateRef.current = newStateValue;
        return newStateValue;
      });
    } else {
      setState(newState);
      stateRef.current = newState;
    }
  }, []);

  return [state, setStateCallback];
}
