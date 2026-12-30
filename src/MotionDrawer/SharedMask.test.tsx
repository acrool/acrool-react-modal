import {act, render, screen} from '@testing-library/react';
import React from 'react';

import {createModal} from '../compose';
import ModalProvider, {modal} from '../Modal';
import {useModal} from '../ModalProvider';
import {IModalOptions} from '../types';


interface IPlayed {
    el: Element
    timing: {duration: number, delay: number, easing: string}
    finish: () => void
}

/** 播放過的動畫，依先後順序 */
let played: IPlayed[] = [];


/**
 * 測試環境 (jsdom) 沒有 Web Animations API：補一個只記錄、由測試決定何時播完的
 */
function fakeAnimate(this: Element, _keyframes: unknown, timing: IPlayed['timing']) {
    let finish = () => {};
    const finished = new Promise<void>(resolve => {
        finish = resolve;
    });
    const animation = {
        finished, playState: 'running', currentTime: 0, startTime: 0, playbackRate: 1, onfinish: null as null | (() => void),
        effect: {getComputedTiming: () => timing, updateTiming: () => undefined},
        play: () => undefined, pause: () => undefined, cancel: () => undefined, commitStyles: () => undefined,
        finish: () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined,
    };
    played.push({
        el: this, timing, finish: () => {
            animation.playState = 'finished';
            animation.onfinish?.();
            finish();
        },
    });
    return animation;
}


/**
 * 產生一個有關閉鈕的光箱
 * @param name
 * @param options
 */
const createSample = (name: string, options?: IModalOptions) => createModal(() => {
    const {hide} = useModal();
    return <button type="button" onClick={() => void hide()}>{name}</button>;
}, options);


/**
 * 等 effect 與排定的工作都跑完
 */
const flush = async () => {
    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 20));
    });
};


/**
 * 按關閉
 * @param name
 */
const close = async (name: string) => {
    act(() => screen.getByRole('button', {name}).click());
    await flush();
};


const getMask = () => document.querySelector('[data-shared-mask], [data-enable-click]');

/**
 * 遮罩播過的動畫的時間與曲線
 */
const getMaskTimings = () => played
    .filter(item => item.el.matches('[data-shared-mask], [data-enable-click]'))
    .map(({timing}) => ({duration: timing.duration, delay: timing.delay, easing: timing.easing}));

const late: IModalOptions = {maskAnimation: {exit: {duration: .3, delay: .05, ease: [.3, 0, .4, 1]}}};
const lateTiming = {duration: 300, delay: 50, easing: 'cubic-bezier(0.3, 0, 0.4, 1)'};


describe('遮罩的動畫設定', () => {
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

    it('沒有設定時，淡入 0.2 秒；淡出 0.2 秒、晚 0.05 秒才開始 (內容先收掉、背景才亮)', async () => {
        act(() => createSample('plain', {isHideWithMaskClick: true}).show());
        await flush();
        await close('plain');

        expect(getMaskTimings()).toEqual([
            {duration: 200, delay: 0, easing: 'ease-out'},
            {duration: 200, delay: 50, easing: 'cubic-bezier(0.3, 0, 0.4, 1)'},
        ]);
    });

    it('淡出可以延遲、換時間與曲線，沒有設定的淡入維持預設', async () => {
        act(() => createSample('late', late).show());
        await flush();
        await close('late');

        const [enter, exit] = getMaskTimings();
        expect([enter.duration, enter.delay]).toEqual([200, 0]);
        expect(exit).toEqual(lateTiming);
    });

    it('只設定延遲時，時間與曲線維持預設', async () => {
        act(() => createSample('delay', {maskAnimation: {exit: {delay: 0}}}).show());
        await flush();
        await close('delay');

        const [, exit] = getMaskTimings();
        expect(exit).toEqual({duration: 200, delay: 0, easing: 'cubic-bezier(0.3, 0, 0.4, 1)'});
    });

    it('遮罩淡完才移除', async () => {
        act(() => createSample('late', late).show());
        await flush();
        await close('late');
        expect(getMask()).not.toBeNull();

        await act(async () => played.forEach(item => item.finish()));
        await flush();
        expect(getMask()).toBeNull();
    });

    it('疊兩層時遮罩只有一張，用最後關閉的那一層的設定', async () => {
        act(() => createSample('below', late).show());
        await flush();
        act(() => createSample('above').show());
        await flush();

        await close('above');
        expect(getMaskTimings()).toHaveLength(1);

        await close('below');
        expect(getMaskTimings()).toHaveLength(2);
        expect(getMaskTimings()[1]).toEqual(lateTiming);
    });

    it('不共用遮罩時，每一層自己的遮罩也照設定', async () => {
        act(() => createSample('own', {...late, isSharedMask: false, isHideWithMaskClick: true}).show());
        await flush();
        await close('own');

        expect(getMaskTimings()[1]).toEqual(lateTiming);
    });
});
