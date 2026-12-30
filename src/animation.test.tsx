import {act, render, screen} from '@testing-library/react';
import React from 'react';

import animation from './animation';
import {createModal} from './compose';
import ModalProvider, {modal} from './Modal';
import {useModal} from './ModalProvider';
import {TAnimationConfig} from './types';


interface IPlayed {
    el: Element
    /** 這一段動的是哪一個屬性 */
    property: string
    timing: {duration: number, delay: number, easing: string}
    finish: () => void
}

/** 播放過的動畫，依先後順序 */
let played: IPlayed[] = [];


/**
 * 測試環境 (jsdom) 沒有 Web Animations API：補一個只記錄、由測試決定何時播完的
 */
function fakeAnimate(this: Element, keyframes: Record<string, unknown>, timing: IPlayed['timing']) {
    let finish = () => {};
    const finished = new Promise<void>(resolve => {
        finish = resolve;
    });
    const fake = {
        finished, playState: 'running', currentTime: 0, startTime: 0, playbackRate: 1, onfinish: null as null | (() => void),
        effect: {getComputedTiming: () => timing, updateTiming: () => undefined},
        play: () => undefined, pause: () => undefined, cancel: () => undefined, commitStyles: () => undefined,
        finish: () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined,
    };
    played.push({
        el: this, property: Object.keys(keyframes)[0], timing, finish: () => {
            fake.playState = 'finished';
            fake.onfinish?.();
            finish();
        },
    });
    return fake;
}


/**
 * 等 effect 與排定的工作都跑完
 */
const flush = async () => {
    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 20));
    });
};


/**
 * 開啟再關閉一個光箱，回傳內容播過的動畫 (不含遮罩)：先進場、後離場
 * @param config 內容的動畫
 */
const playContent = async (config: TAnimationConfig) => {
    const Sample = createModal(() => {
        const {hide} = useModal();
        return <button type="button" onClick={() => void hide()}>close</button>;
    }, {animation: config});

    act(() => Sample.show());
    await flush();
    const entered = played.length;
    act(() => screen.getByRole('button', {name: 'close'}).click());
    await flush();

    const pick = (list: IPlayed[]) => list
        .filter(item => !item.el.matches('[data-shared-mask], [data-enable-click]'))
        .reduce<Record<string, IPlayed['timing']>>((map, {property, timing}) => {
            return {...map, [property]: {duration: timing.duration, delay: timing.delay, easing: timing.easing}};
        }, {});
    return {enter: pick(played.slice(0, entered)), exit: pick(played.slice(entered))};
};


/** 進場：一路減速、不回彈，淡入走在前面 */
const enterTiming = {
    opacity: {duration: 120, delay: 0, easing: 'ease-out'},
    transform: {duration: 400, delay: 0, easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)'},
};

/** 離場：比進場短、不減速，很快淡掉 */
const exitTiming = {
    opacity: {duration: 120, delay: 0, easing: 'linear'},
    transform: {duration: 200, delay: 0, easing: 'cubic-bezier(0.3, 0.2, 0.7, 0.8)'},
};


describe('內建動畫的預設時間與曲線', () => {
    beforeEach(() => {
        played = [];
        Object.defineProperty(Element.prototype, 'animate', {configurable: true, writable: true, value: fakeAnimate});
        render(<ModalProvider/>);
    });

    afterEach(async () => {
        act(() => modal.hideAll());
        await flush();
        await act(async () => played.forEach(item => item.finish()));
        await flush();
        delete (Element.prototype as Partial<Element>).animate;
    });

    it.each([
        ['zoomInCenter', animation.zoomInCenter],
        ['zoomInDown', animation.zoomInDown],
        ['generateFadeInFromTop', animation.generateFadeInFromTop()],
    ])('%s 進場淡入 0.12 秒、位移 0.4 秒慢慢停住；離場淡出 0.12 秒、位移 0.2 秒', async (_name, config) => {
        expect(await playContent(config)).toEqual({enter: enterTiming, exit: exitTiming});
    });

    it('generateFadeInFromTopCentered 離場只淡出', async () => {
        expect(await playContent(animation.generateFadeInFromTopCentered())).toEqual({enter: enterTiming, exit: {opacity: exitTiming.opacity}});
    });

    it('zoomInCenter 縮放的幅度小、不回彈：由 0.95 倍放大，關閉時縮到 0.97 倍', () => {
        expect(animation.zoomInCenter.enter?.keyframes.transform).toEqual(['translate(-50%, -50%) scale(.95)', 'translate(-50%, -50%) scale(1)']);
        expect(animation.zoomInCenter.exit?.keyframes.transform).toBe('translate(-50%, -50%) scale(.97)');
    });

    it('滑入的抽屜維持自己的時間，不套用預設', () => {
        expect(animation.slideLeftInRight.enter?.options).toEqual({duration: .3, ease: 'easeOut'});
        expect(animation.slideUpInBottom.exit?.options).toEqual({duration: .2, ease: 'easeIn'});
    });
});
