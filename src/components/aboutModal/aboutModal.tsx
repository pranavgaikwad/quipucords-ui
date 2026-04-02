import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AboutModal as PfAboutModal } from '@patternfly/react-core';
import { detect } from 'detect-browser';
import moment from 'moment/moment';
import { helpers } from '../../helpers';
import { useUserApi } from '../../hooks/useLoginApi';
import { useStatusApi, type ApiStatusSuccessType } from '../../hooks/useStatusApi';
import backgroundImageSrc from '../../images/aboutBg.png';

interface AboutModalProps {
  currentYear?: string;
  isOpen?: boolean;
  onClose?: () => void;
  titleImg?: string;
  uiName?: string;
  uiVersion?: string;
  useStatus?: typeof useStatusApi;
  useUser?: typeof useUserApi;
}

const AboutModal: React.FC<AboutModalProps> = ({
  currentYear = moment.utc(helpers.getCurrentDate()).format('YYYY'),
  isOpen = false,
  onClose = Function.prototype,
  titleImg = helpers.getTitleImg(),
  uiName = helpers.UI_NAME,
  uiVersion = helpers.UI_VERSION,
  useStatus = useStatusApi,
  useUser = useUserApi
}) => {
  const { t } = useTranslation();
  const { getStatus } = useStatus();
  const { getUser } = useUser();
  const [userName, setUserName] = useState<string>();
  const [stats, setStats] = useState<ApiStatusSuccessType>();
  const browser = detect();
  const loadingClassName = (!stats && 'fadein') || '';

  useEffect(() => {
    if (isOpen && !stats) {
      getUser().then(username => setUserName(username));
      getStatus().then(
        data => setStats(data),
        error => console.error(`About status error: ${error} `)
      );
    }
  }, [isOpen, getStatus, getUser, stats]);

  return (
    <PfAboutModal
      aria-label={uiName}
      backgroundImageSrc={backgroundImageSrc as string}
      brandImageAlt={uiName}
      brandImageSrc={titleImg}
      isOpen={isOpen}
      onClose={() => onClose()}
      trademark={t('about.copyright', { year: currentYear })}
    >
      <div className={loadingClassName}>
        <dl>
          {userName && (
            <React.Fragment>
              <dt>{t('about.username')}</dt>
              <dd>{userName}</dd>
            </React.Fragment>
          )}
          {browser && (
            <React.Fragment>
              <dt>{t('about.browser-version')}</dt>
              <dd>{`${browser.name} ${browser.version}`}</dd>
            </React.Fragment>
          )}
          {browser && (
            <React.Fragment>
              <dt>{t('about.browser-os')}</dt>
              <dd>{browser.os || ''}</dd>
            </React.Fragment>
          )}
          {uiVersion && (
            <React.Fragment>
              <dt>{t('about.ui-version')}</dt>
              <dd>{uiVersion}</dd>
            </React.Fragment>
          )}
          {stats?.server_version && (
            <React.Fragment>
              <dt className={loadingClassName}>
                {t('about.server-version')}
              </dt>
              <dd className={loadingClassName}>
                {stats.server_version}
              </dd>
            </React.Fragment>
          )}
          {stats?.platform.machine && (
            <React.Fragment>
              <dt className={loadingClassName}>
                {t('about.server-cpu-arch')}
              </dt>
              <dd className={loadingClassName}>
                {stats.platform.machine}
              </dd>
            </React.Fragment>
          )}
        </dl>
      </div>
    </PfAboutModal>
  );
};

export { AboutModal as default, AboutModal, type AboutModalProps };
