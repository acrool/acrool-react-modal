import {act, render, screen} from '@testing-library/react';
import React from 'react';

import {createModal} from '../compose';
import ModalProvider, {modal} from '../Modal';
import {useModal} from '../ModalProvider';


/**
 * 測試用的內容：有一個關閉鈕
 */
const Content = () => {
    const {hide} = useModal();
    return <div role="dialog" aria-label="sample">
        <button type="button" onClick={() => void hide()}>close</button>
    </div>;
};

const SampleModal = createModal(Content);


/**
 * 等 effect 與排定的工作都跑完
 */
const flush = async () => {
    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
    });
};


/*
 * 測試環境 (jsdom) 沒有 Web Animations API，走的是「不播放動畫」的路徑，
 * 和使用者開啟「減少動態效果」相同 (checkIsSkipMotion)
 */
describe('不播放動畫時的離場', () => {
    afterEach(async () => {
        act(() => modal.hideAll());
        await flush();
    });

    it('關閉後節點要移除', async () => {
        render(<ModalProvider/>);

        act(() => SampleModal.show());
        await flush();
        expect(screen.getByRole('dialog', {name: 'sample'})).toBeTruthy();

        act(() => screen.getByRole('button', {name: 'close'}).click());
        await flush();
        expect(screen.queryByRole('dialog', {name: 'sample'})).toBeNull();
    });

    it('關閉最後一層後，共用遮罩也要移除', async () => {
        const {container} = render(<ModalProvider/>);

        act(() => SampleModal.show());
        await flush();
        expect(document.querySelector('[data-shared-mask]')).not.toBeNull();

        act(() => screen.getByRole('button', {name: 'close'}).click());
        await flush();
        expect(document.querySelector('[data-shared-mask]')).toBeNull();
        expect(container).toBeTruthy();
    });

    it('兩層都關閉後都要移除', async () => {
        render(<ModalProvider/>);

        act(() => SampleModal.show());
        act(() => SampleModal.show());
        await flush();
        expect(screen.getAllByRole('dialog', {name: 'sample'})).toHaveLength(2);

        act(() => screen.getAllByRole('button', {name: 'close'})[1].click());
        await flush();
        expect(screen.getAllByRole('dialog', {name: 'sample'})).toHaveLength(1);

        act(() => screen.getByRole('button', {name: 'close'}).click());
        await flush();
        expect(screen.queryByRole('dialog', {name: 'sample'})).toBeNull();
    });
});
