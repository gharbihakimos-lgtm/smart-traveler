import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { BellRing, Clock3, X } from 'lucide-react';
import { toast } from 'sonner';

const DAILY_REMINDER_ID = 7101;
const TEST_REMINDER_ID = 7102;
const DEPARTURE_REMINDER_ID = 7103;

async function requestPermission() {
  let permission = await LocalNotifications.checkPermissions();
  if (permission.display !== 'granted') permission = await LocalNotifications.requestPermissions();
  if (permission.display !== 'granted') throw new Error('Autorise les notifications SmartStay dans les réglages Android.');
}

export default function NotificationSettings({ onClose, tripDateStart, tripDestination }) {
  const isNative = Capacitor.isNativePlatform();
  const [time, setTime] = useState(() => localStorage.getItem('smartstay-reminder-time') || '18:00');
  const [enabled, setEnabled] = useState(() => localStorage.getItem('smartstay-reminder-enabled') === 'true');
  const [departureEnabled, setDepartureEnabled] = useState(() => localStorage.getItem('smartstay-departure-reminder') === 'true');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isNative || !enabled) return;
    (async () => {
      try {
        const { notifications } = await LocalNotifications.getPending();
        if (!notifications.some(item => item.id === DAILY_REMINDER_ID)) {
          const [hour, minute] = time.split(':').map(Number);
          await LocalNotifications.schedule({ notifications: [{
            id: DAILY_REMINDER_ID,
            title: 'Un prochain séjour vous attend',
            body: 'Ouvrez SmartStay pour préparer ou retrouver votre recherche de voyage.',
            schedule: { on: { hour, minute } }
          }] });
        }
      } catch (error) {
        console.error('Impossible de restaurer le rappel SmartStay', error);
      }
    })();
  }, [enabled, isNative, time]);

  const saveDailyReminder = async () => {
    if (!isNative) return toast.error('Les rappels programmés sont disponibles dans l’application Android.');
    setBusy(true);
    try {
      await requestPermission();
      await LocalNotifications.cancel({ notifications: [{ id: DAILY_REMINDER_ID }] });
      const [hour, minute] = time.split(':').map(Number);
      await LocalNotifications.schedule({ notifications: [{
        id: DAILY_REMINDER_ID,
        title: 'Un prochain séjour vous attend',
        body: 'Ouvrez SmartStay pour préparer ou retrouver votre recherche de voyage.',
        schedule: { on: { hour, minute } }
      }] });
      localStorage.setItem('smartstay-reminder-time', time);
      localStorage.setItem('smartstay-reminder-enabled', 'true');
      setEnabled(true);
      toast.success(`Rappel quotidien activé à ${time}.`);
    } catch (error) {
      toast.error(error.message || 'Impossible d’activer les notifications.');
    } finally {
      setBusy(false);
    }
  };

  const disableDailyReminder = async () => {
    if (isNative) await LocalNotifications.cancel({ notifications: [{ id: DAILY_REMINDER_ID }] });
    localStorage.setItem('smartstay-reminder-enabled', 'false');
    setEnabled(false);
    toast.success('Rappel quotidien désactivé.');
  };

  const toggleDepartureReminder = async () => {
    if (!isNative) return toast.error('Les rappels de départ sont disponibles dans l’application Android.');
    if (!tripDateStart) return toast.error('Choisis d’abord une date de départ dans ta recherche.');

    setBusy(true);
    try {
      if (departureEnabled) {
        await LocalNotifications.cancel({ notifications: [{ id: DEPARTURE_REMINDER_ID }] });
        localStorage.setItem('smartstay-departure-reminder', 'false');
        setDepartureEnabled(false);
        toast.success('Rappel avant le départ désactivé.');
      } else {
        await requestPermission();
        const departureDate = new Date(`${tripDateStart}T09:00:00`);
        const reminderDate = new Date(departureDate.getTime() - 2 * 24 * 60 * 60 * 1000);
        const scheduleAt = reminderDate.getTime() > Date.now()
          ? reminderDate
          : new Date(Date.now() + 10 * 1000);

        await LocalNotifications.cancel({ notifications: [{ id: DEPARTURE_REMINDER_ID }] });
        await LocalNotifications.schedule({
          notifications: [{
            id: DEPARTURE_REMINDER_ID,
            title: `Départ proche : ${tripDestination || 'Ton séjour'}`,
            body: `Pense à vérifier tes valises et réservations pour le ${tripDateStart}.`,
            schedule: { at: scheduleAt }
          }]
        });
        localStorage.setItem('smartstay-departure-reminder', 'true');
        setDepartureEnabled(true);
        toast.success(reminderDate.getTime() > Date.now()
          ? 'Rappel programmé 48h avant le départ.'
          : 'Date très proche : rappel programmé dans 10 secondes.');
      }
    } catch (error) {
      toast.error(error.message || 'Impossible de programmer le rappel de départ.');
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    if (!isNative) return toast.error('Les notifications sont disponibles dans l’application Android.');
    setBusy(true);
    try {
      await requestPermission();
      await LocalNotifications.schedule({ notifications: [{
        id: TEST_REMINDER_ID,
        title: 'SmartStay est prêt',
        body: 'Les notifications fonctionnent sur cet appareil.',
        schedule: { at: new Date(Date.now() + 5000) }
      }] });
      toast.success('Notification d’essai prévue dans 5 secondes.');
    } catch (error) {
      toast.error(error.message || 'Impossible d’envoyer la notification d’essai.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="notification-settings-title" style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,.55)', display: 'grid', placeItems: 'center', padding: '1rem' }}>
      <section className="card fade-in" style={{ width: 'min(100%, 440px)', position: 'relative' }}>
        <button aria-label="Fermer" onClick={onClose} className="btn-secondary" style={{ position: 'absolute', top: 12, right: 12, padding: '.45rem', display: 'grid', placeItems: 'center' }}><X size={18} /></button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.7rem', marginBottom: '.5rem', color: 'var(--primary)' }}><BellRing size={22} /><h2 id="notification-settings-title" style={{ margin: 0 }}>Rappels SmartStay</h2></div>
        <p style={{ color: 'var(--text-muted)' }}>Choisis si tu veux un rappel quotidien pour penser à ton prochain voyage. Tu peux le désactiver à tout moment.</p>
        {isNative ? <>
          <label htmlFor="reminder-time" style={{ display: 'block', fontWeight: 700, margin: '1rem 0 .4rem' }}>Heure du rappel</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}><Clock3 size={18} /><input id="reminder-time" className="form-input" type="time" value={time} onChange={event => setTime(event.target.value)} style={{ width: 'auto' }} /></div>
          <p style={{ fontSize: '.85rem', color: 'var(--text-muted)' }}>{enabled ? `Rappel quotidien actif à ${time}.` : 'Aucun rappel programmé.'}</p>
          <div style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <button className="btn" disabled={busy} onClick={saveDailyReminder}>{enabled ? 'Mettre à jour' : 'Activer le rappel'}</button>
            {enabled && <button className="btn-secondary" disabled={busy} onClick={disableDailyReminder}>Désactiver</button>}
          </div>
          <button className="btn-secondary" disabled={busy} onClick={sendTest} style={{ marginTop: '.8rem' }}>M’envoyer une notification d’essai</button>
          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontWeight: 700, marginBottom: '.35rem' }}>Rappel avant le départ</div>
            <p style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginTop: 0 }}>
              {tripDateStart ? `Voyage prévu le ${tripDateStart}${tripDestination ? ` (${tripDestination})` : ''}.` : 'Sélectionne une date de départ pour activer ce rappel.'}
            </p>
            <button className={departureEnabled ? 'btn-secondary' : 'btn'} disabled={busy} onClick={toggleDepartureReminder}>
              {departureEnabled ? 'Désactiver le rappel départ' : 'Me rappeler 48h avant'}
            </button>
          </div>
        </> : <p style={{ padding: '.8rem', borderRadius: 10, background: 'var(--bg-secondary, var(--border))' }}>Les rappels programmés sont disponibles dans l’application Android. Sur le site web, les notifications ne sont pas activées.</p>}
      </section>
    </div>
  );
}
