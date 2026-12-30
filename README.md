# Acrool React Modal

<a href="https://acrool-react-modal.pages.dev/" title="Acrool React Modal - This is a modal function for React development loading modal">
    <img src="https://raw.githubusercontent.com/acrool/acrool-react-modal/main/example/public/og.webp" alt="Acrool React Modal Logo"/>
</a>

<p align="center">
    This is a toast message function for React development notifications
</p>

<div align="center">

[![NPM](https://img.shields.io/npm/v/@acrool/react-modal.svg?style=for-the-badge)](https://www.npmjs.com/package/@acrool/react-modal)
[![npm](https://img.shields.io/bundlejs/size/@acrool/react-modal?style=for-the-badge)](https://github.com/acrool/@acrool/react-modal/blob/main/LICENSE)
[![npm](https://img.shields.io/npm/l/@acrool/react-modal?style=for-the-badge)](https://github.com/acrool/react-modal/blob/main/LICENSE)

[![npm downloads](https://img.shields.io/npm/dm/@acrool/react-modal.svg?style=for-the-badge)](https://www.npmjs.com/package/@acrool/react-modal)
[![npm](https://img.shields.io/npm/dt/@acrool/react-modal.svg?style=for-the-badge)](https://www.npmjs.com/package/@acrool/react-modal)

</div>


`^2.0.0 support react >=19.0.0 <20.0.0, animation by motion (Web Animations API), no framer-motion`

`^1.1.0 support react >=19.0.0 <20.0.0, framer-motion@12`


## Features

- Supports queue modal list
- Plug and unplug using `@acrool/react-portal` and `motion` (AnimatePresence + mini animate)
- Quickly create light box effects and send them to the outside to avoid hierarchical problems
- Support [@acrool/react-router-hash](https://github.com/acrool/acrool-react-router-hash) lightbox (using createControlledModal)
- Modal open auto add `acrool_model-open` body overflow style class
- export BodyScroll utils (state control)

## Install

```bash
yarn add @acrool/react-modal
```

> `motion` is installed as a dependency. If your project also uses `motion`, keep a single copy (same major version) so the `AnimatePresence` context is shared.

### Migrating from 1.x

`animation` is no longer framer-motion `variants` / `transition`. It is now `{style, enter, exit}`:

```ts
createModal(MyModal, {
    animation: {
        // static style (positioning), not animated
        style: {position: 'absolute', left: '50%', top: '40px'},
        // keyframes are played by the Web Animations API; write translate / scale as a transform string
        enter: {keyframes: {opacity: [0, 1], transform: ['translate(-50%, -20px)', 'translate(-50%, 0px)']}, options: {duration: .2}},
        exit: {keyframes: {opacity: 0, transform: 'translate(-50%, -20px)'}, options: {duration: .2}},
    },
});
```

- `options.ease` accepts `linear` / `easeIn` / `easeOut` / `easeInOut` or a cubic-bezier array. Spring is not supported.
- `options.opacity` / `options.transform` give one property its own `duration` / `delay` / `ease`, e.g. `{duration: .4, opacity: {duration: .12}}` lets the fade finish before the movement.
- The built-in presets (`animation.zoomInCenter`, `animation.generateFadeInFromTop()` ...) keep the same names.
- Animations are skipped when the user enables "reduce motion".


## Usage

add in your index.tsx
```tst
import "@acrool/react-modal/dist/index.css";
```

add in your App.tsx

> It should be noted that it must be within the scope of `Router Provider`. Another way is to place it in `Layout` and `Outlet` middle layer.


```tsx
import {ModalPortal} from "@acrool/react-modal";

const App = () => {
    return (
        <div>
            <BaseUsed/>
            <ModalPortal/>
        </div>
    );
};
```

- Here are two ways to use it
  - [A. Custom modal component](#a-custom-modal-component)
  - [B. Custom state modal component](#b-custom-state-modal-component)


## A. Custom modal component

Add the lightbox to the display column list by throwing the Show method

***Defined Modal***

```tsx
import {animation, createModal, IModalOptions, useModal} from '@acrool/react-modal';

interface IProps {
    myVar: string
}

const PromotionModal = (args: IProps) => {
    const {hide} = useModal();

    return <div>
        <div>Test2 content</div>
        <button type="button" onClick={hide}>X </button>
    </div>;
}

export default createModal(
    PromotionModal,
    {
        animation: animation.generateFadeInFromTop()
    },
);
```

***Use Modal***

then in your page

```tsx
const ExamplePage = () => {
    return <div>
        <button type="button" onClick={() => PromotionModal.show({myVar: 'Imageine'})}>Show Modal</button>
    </div>
}
```









## B. Custom state modal component

The inside of the light box is controlled by its own state, which is displayed through rendering, such as using HashRouter.

***Defined Modal***

```tsx
import {animation, createStateModal, IModalOptions, useModal} from '@acrool/react-modal';
import {useHashParams} from '@acrool/react-router-hash';


const PromotionHashModal = () => {
      const {hide} = useModal();
      const navigate = useNavigate();
      const {id} = useHashParams<{id: string}>();

      useEffect(() => {
        return () => {
          navigate({...location, hash: undefined});
        };
      }, []);

      const handleOnHide = () => {
        hide();
      };
      
      // const handleOnClose = () => {
      //     hide().then(() => {
      //         navigate({hash: undefined});
      //     })
      // }

  return <div>
          <div>Test2 content</div>
          <button type="button" onClick={handleOnClose}>Close Modal</button>
      </div>;
}

export default createStateModal(
    PromotionHashModal,
    {
      animation: animation.generateFadeInFromTop(),
      isHideWithMaskClick: true,
    },
);
```


***Defined Hash Route***

> It should be noted that it must be within the scope of `Router Provider`. Another way is to place it in `Layout` and `Outlet` middle layer.

```tsx
import {HashRoute,HashRoutes} from '@acrool/react-router-hash';
import {createBrowserHistory} from 'history';
import {BrowserRouter as Router,Route, Routes} from 'react-router-dom';

const history = createBrowserHistory({window});

const RouterSetting = () => {
    return <Router>

        <Routes>
            <Route path="/" element={<Example/>} />
        </Routes>

        <HashRoutes>
            <HashRoute path="promotion/:id" element={<PromotionHashModal/>}/>
        </HashRoutes>

        {/* Add this */}
        <ModalPortal/>

    </Router>;
};
```



***Use Modal***

then in your page

```tsx
import {useNavigate} from 'react-router-dom';

const ExamplePage = () => {
    const navigate = useNavigate();
    return <div>
        <button type="button" onClick={() => navigate({hash: '/promotion/1'})}>Show Modal</button>
        <button type="button" onClick={() => navigate({hash: '/promotion/2'})}>Show Modal</button>
    </div>
}
```



- 😁 [Animation Sample](src/animation.ts)
  - fadeInDown: (default), ex Base modal style
  - zoomInDown
  - slideInLeft: ex Drawer slider
  - slideInRight: ex Drawer slider
  - slideInUp: ex Dropdown
  - custom: `{style, enter, exit}`, see [Migrating from 1.x](#migrating-from-1x)
   ```tsx
  animation = {
     enter: {keyframes: {opacity: [0, 1], transform: ['translateY(-20px)', 'translateY(0px)']}, options: {duration: .2}},
     exit: {keyframes: {opacity: 0, transform: 'translateY(-40px)'}, options: {duration: .2}},
  }
  ```

- Default timing of the presets that fade in (`zoomInCenter`, `zoomInDown`, `generateFadeInFromTop()`, `generateFadeInFromTopCentered()`):
  the mask darkens first, the content fades in quickly and settles without bouncing; on close the content leaves first and the background brightens slightly later.

  | | fade | movement |
  |---|---|---|
  | enter | `.12`s `easeOut` | `.4`s `[.2, .6, .2, 1]` |
  | exit | `.12`s `linear` | `.2`s `[.3, .2, .7, .8]` |

  `zoomInCenter` scales from `.95` and leaves at `.97`. The slide presets (drawer, dropdown) keep their own timing.

- `maskAnimation`: timing of the mask fade. Only `duration` / `delay` / `ease` can be set; what you leave out keeps the default
  (enter `.2`s `easeOut`; exit `.2`s, delayed `.05`s, `[.3, 0, .4, 1]`)
   ```tsx
  // fade out together with the content, without the delay
  maskAnimation = {
     exit: {delay: 0, ease: 'easeOut'},
  }
  ```
  The shared mask is a single element: it fades in with the options of the modal that brings it in, and fades out with the options of the last modal closed.


There is also a example that you can play with it:

[![Play react-editext-example](https://raw.githubusercontent.com/acrool/acrool-react-modal/main/play-in-example-button.svg)](https://acrool-react-modal.pages.dev)


## License

MIT © [Acrool](https://github.com/acrool) & [Imagine](https://github.com/imagine10255)


## Refer to

- [https://github.com/ebay/nice-modal-react](https://github.com/ebay/nice-modal-react)
- [https://animate.style](https://animate.style)
