import { useEffect } from 'react';
import { useRegisterTitle } from '../navigation/pageChrome';
import { APP_NAME } from '../utils/constants';

/** Title of the current page: browser tab, and compact title of the phone navigation bar. */
export function useDocumentTitle(title: string): void {
  useRegisterTitle(title);
  useEffect(() => {
    document.title = `${title} · ${APP_NAME}`;
  }, [title]);
}
