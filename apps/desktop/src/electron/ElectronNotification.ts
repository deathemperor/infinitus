import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
<<<<<<< HEAD

import * as Electron from "electron";

/** Fork (#270 B): the Dock badge, main-process only. Banners are the renderer's `Notification` (#1032). */
export class ElectronNotification extends Context.Service<
  ElectronNotification,
  {
    readonly setBadgeCount: (count: number) => Effect.Effect<void>;
  }
>()("@infinitus/desktop/electron/ElectronNotification") {}

/** @public */
export const make = ElectronNotification.of({
  setBadgeCount: Effect.fn("ElectronNotification.setBadgeCount")(function (count) {
    return Effect.sync(() => {
      Electron.app.setBadgeCount(count);
    });
  }),
});

export const layer = Layer.succeed(ElectronNotification, make);
=======
import * as Scope from "effect/Scope";

import * as Electron from "electron";

export class ElectronNotification extends Context.Service<
  ElectronNotification,
  {
    readonly isSupported: Effect.Effect<boolean>;
    readonly create: (
      options: Electron.NotificationConstructorOptions,
    ) => Effect.Effect<Electron.Notification>;
    /** Windows only. Also delivers the click that started the app. */
    readonly onActivation: (
      listener: (details: Electron.ActivationArguments) => void,
    ) => Effect.Effect<void, never, Scope.Scope>;
  }
>()("@infinitus/desktop/electron/ElectronNotification") {}

export const layer = Layer.succeed(
  ElectronNotification,
  ElectronNotification.of({
    isSupported: Effect.sync(() => Electron.Notification.isSupported()),
    create: Effect.fn("ElectronNotification.create")(function (options) {
      return Effect.sync(() => new Electron.Notification(options));
    }),
    onActivation: Effect.fn("ElectronNotification.onActivation")(function (listener) {
      return Effect.acquireRelease(
        Effect.sync(() => Electron.Notification.handleActivation(listener)),
        () => Effect.sync(() => Electron.Notification.handleActivation(() => undefined)),
      );
    }),
  }),
);
>>>>>>> upstream-sync-832ff23977-upstream-renamed
