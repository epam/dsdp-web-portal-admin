import { Action } from 'redux';
import { Observable, of } from 'rxjs';
import { filter, map, mergeMap } from 'rxjs/operators';
import { catchError } from '#shared/utils/apiHelpers';
import { ERROR_TYPE } from '#shared/types/common';
import * as api from 'api/config';
import { AjaxResponse } from 'rxjs/internal/observable/dom/AjaxObservable';
import { BpModelerTemplate } from 'types/config';
import { EXTENDED_BP_TEMPLATE_IDS, Feature } from 'constants/features';
import { isFeatureEnabled } from 'utils/features';
import {
  getBpModelerTemplatesError,
  getBpModelerTemplatesRequest,
  getBpModelerTemplatesSuccess,
} from './slice';

export const getBpModelerTemplatesEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(getBpModelerTemplatesRequest.match),
    mergeMap(() => {
      return api.getBpModelerTemplates().pipe(
        map((ajaxResponse) => {
          const { response } = ajaxResponse as AjaxResponse;
          const templates = isFeatureEnabled(Feature.extendedBpTemplates)
            ? response
            : (response as BpModelerTemplate[]).filter(({ id }) => !EXTENDED_BP_TEMPLATE_IDS.includes(id));
          return getBpModelerTemplatesSuccess(templates);
        }),
        catchError(() => of(getBpModelerTemplatesError({
          type: ERROR_TYPE.NOTIFICATION,
        }))),
      );
    }),
  );
};
