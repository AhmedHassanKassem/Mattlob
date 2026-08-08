interface IFetchAction {
  type: string;
  // the store is not typed per feature yet, payloads keep the shape the API sends
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any;
}

/**
 * Builds the `{ [key]: data, loading }` reducer shared by every fetch feature:
 * the success action stores the payload and clears loading, the loading action
 * sets it again.
 */
export const createFetchReducer = <K extends string, T = IFetchAction['payload']>(
  key: K,
  successType: string,
  loadingType: string,
  initialValue: NoInfer<T>
) => {
  type State = { [P in K]: T } & { loading: boolean };

  const initialState = { [key]: initialValue, loading: true } as State;

  return (state: State = initialState, action: IFetchAction): State => {
    switch (action.type) {
      case successType:
        return { ...state, [key]: action.payload, loading: false };

      case loadingType:
        return { ...state, loading: true };

      default:
        return state;
    }
  };
};
