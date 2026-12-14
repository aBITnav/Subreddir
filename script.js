'use strict';

let modalCounter = 0;
let activeRequestId = 0;

/**
 * Validate that a URL is an HTTPS URL safe to use in DOM attributes.
 * @param {string} url
 * @returns {boolean}
 */
function isValidHttpsUrl(url) {
    if (typeof url !== 'string' || !url.startsWith('https://')) {
        return false;
    }
    try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:';
    } catch (_err) {
        return false;
    }
}

/**
 * Remove all child nodes from an element without using innerHTML.
 * @param {HTMLElement} element
 */
function clearElement(element) {
    if (!element) {
        return;
    }
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

/**
 * Render an informational or error status banner inside the gallery container.
 * @param {HTMLElement} container
 * @param {string} message
 * @param {boolean} isError
 */
function showStatusMessage(container, message, isError) {
    if (!container) {
        return;
    }
    clearElement(container);

    const wrapper = document.createElement('div');
    wrapper.className = 'col-12';

    const alertBox = document.createElement('div');
    alertBox.className = isError
        ? 'alert alert-danger status-message mx-auto my-4'
        : 'alert alert-light status-message mx-auto my-4';
    alertBox.setAttribute('role', isError ? 'alert' : 'status');
    alertBox.textContent = message;

    wrapper.appendChild(alertBox);
    container.appendChild(wrapper);
}

/**
 * Reset the zoomed state on a modal element and its toggle button.
 * @param {HTMLElement|null} modalEl
 */
function resetZoom(modalEl) {
    if (!modalEl) {
        return;
    }
    modalEl.classList.remove('is-zoomed');
    if (modalEl.id) {
        const button = document.getElementById('but' + modalEl.id);
        if (button) {
            button.textContent = 'Zoom In';
            button.setAttribute('aria-pressed', 'false');
        }
    }
}

/**
 * Toggle zoom mode on a preview modal by its element ID.
 * @param {string} targetId
 */
function zoom(targetId) {
    if (!targetId) {
        return;
    }
    const button = document.getElementById('but' + targetId);
    const targetEl = document.getElementById(targetId);
    if (!button || !targetEl) {
        return;
    }

    const shouldZoomIn = !targetEl.classList.contains('is-zoomed');
    if (shouldZoomIn) {
        targetEl.classList.add('is-zoomed');
        button.textContent = 'Zoom Out';
        button.setAttribute('aria-pressed', 'true');
    } else {
        resetZoom(targetEl);
    }
}

/**
 * Close any zoomed preview and open modal when Escape is pressed.
 */
function closeZoomedPreview() {
    if (typeof document === 'undefined') {
        return;
    }

    const zoomedElements = document.querySelectorAll('.is-zoomed');
    zoomedElements.forEach(function (el) {
        resetZoom(el);
    });

    const openModals = document.querySelectorAll('.modal.show');
    openModals.forEach(function (modalEl) {
        resetZoom(modalEl);
        if (typeof window !== 'undefined' && window.jQuery && typeof window.jQuery(modalEl).modal === 'function') {
            window.jQuery(modalEl).modal('hide');
        } else {
            modalEl.classList.remove('show');
            modalEl.style.display = 'none';
            modalEl.setAttribute('aria-hidden', 'true');
        }
    });
}

/**
 * Build a card + preview modal DOM subtree safely without innerHTML.
 * @param {{title?: string, author?: string, upvotes?: number, url: string}} cardInfo
 * @returns {HTMLElement|null}
 */
function makeList(cardInfo) {
    if (!cardInfo || !isValidHttpsUrl(cardInfo.url)) {
        return null;
    }

    modalCounter += 1;
    const targetId = 'postModal-' + modalCounter;
    const authorText = typeof cardInfo.author === 'string' && cardInfo.author.trim()
        ? cardInfo.author
        : 'unknown';
    const titleText = typeof cardInfo.title === 'string' && cardInfo.title.trim()
        ? cardInfo.title
        : 'Reddit image post';
    const upvotesText = String(typeof cardInfo.upvotes === 'number' ? cardInfo.upvotes : 0);

    const col = document.createElement('div');
    col.className = 'col-sm mb-4 d-flex justify-content-center';

    const card = document.createElement('div');
    card.className = 'card bg-light bg-gradient border-secondary mb-3';
    card.id = 'card-' + targetId;

    const cardHeader = document.createElement('div');
    cardHeader.className = 'card-header winter-neva-gradient';

    const cardAuthor = document.createElement('h4');
    cardAuthor.className = 'card-text';
    cardAuthor.textContent = authorText;
    cardHeader.appendChild(cardAuthor);

    const cardBody = document.createElement('div');
    cardBody.className = 'card-body d-flex align-items-center justify-content-center';
    cardBody.setAttribute('role', 'button');
    cardBody.setAttribute('tabindex', '0');
    cardBody.setAttribute('data-toggle', 'modal');
    cardBody.setAttribute('data-target', '#' + targetId);
    cardBody.setAttribute('aria-label', 'Preview post: ' + titleText);
    cardBody.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            cardBody.click();
        }
    });

    const cardImage = document.createElement('img');
    cardImage.className = 'card-img-bottom';
    cardImage.src = cardInfo.url;
    cardImage.alt = titleText;
    cardImage.loading = 'lazy';
    cardBody.appendChild(cardImage);

    card.appendChild(cardHeader);
    card.appendChild(cardBody);
    col.appendChild(card);

    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = targetId;
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-hidden', 'true');

    const modalDialog = document.createElement('div');
    modalDialog.className = 'modal-dialog modal-dialog-centered';
    modalDialog.setAttribute('role', 'document');

    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content';

    const modalHeader = document.createElement('div');
    modalHeader.className = 'modal-header';

    const modalTitle = document.createElement('h4');
    modalTitle.className = 'modal-title';
    modalTitle.textContent = authorText;

    const headerCloseBtn = document.createElement('button');
    headerCloseBtn.type = 'button';
    headerCloseBtn.className = 'close';
    headerCloseBtn.setAttribute('data-dismiss', 'modal');
    headerCloseBtn.setAttribute('aria-label', 'Close');
    headerCloseBtn.addEventListener('click', function () {
        resetZoom(modal);
    });

    const closeSymbol = document.createElement('span');
    closeSymbol.setAttribute('aria-hidden', 'true');
    closeSymbol.textContent = '\u00d7';
    headerCloseBtn.appendChild(closeSymbol);

    modalHeader.appendChild(modalTitle);
    modalHeader.appendChild(headerCloseBtn);

    const modalBody = document.createElement('div');
    modalBody.className = 'modal-body text-center';

    const modalImage = document.createElement('img');
    modalImage.className = 'card-img-top modal-preview-img';
    modalImage.src = cardInfo.url;
    modalImage.alt = titleText;

    const modalCaption = document.createElement('p');
    modalCaption.className = 'lead mt-3';
    modalCaption.textContent = titleText;

    modalBody.appendChild(modalImage);
    modalBody.appendChild(modalCaption);

    const modalFooter = document.createElement('div');
    modalFooter.className = 'modal-footer';

    const upvoteWrap = document.createElement('span');
    upvoteWrap.className = 'mr-auto d-flex align-items-center';

    const thumbIcon = document.createElement('i');
    thumbIcon.className = 'fa fa-thumbs-up fa-2x mr-2';
    thumbIcon.setAttribute('aria-hidden', 'true');

    const upvoteValue = document.createElement('span');
    upvoteValue.textContent = upvotesText;

    upvoteWrap.appendChild(thumbIcon);
    upvoteWrap.appendChild(upvoteValue);

    const zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.className = 'btn btn-primary';
    zoomBtn.id = 'but' + targetId;
    zoomBtn.textContent = 'Zoom In';
    zoomBtn.setAttribute('aria-pressed', 'false');
    zoomBtn.addEventListener('click', function () {
        zoom(targetId);
    });

    const footerCloseBtn = document.createElement('button');
    footerCloseBtn.type = 'button';
    footerCloseBtn.className = 'btn btn-danger';
    footerCloseBtn.setAttribute('data-dismiss', 'modal');
    footerCloseBtn.textContent = 'Close';
    footerCloseBtn.addEventListener('click', function () {
        resetZoom(modal);
    });

    modalFooter.appendChild(upvoteWrap);
    modalFooter.appendChild(zoomBtn);
    modalFooter.appendChild(footerCloseBtn);

    modalContent.appendChild(modalHeader);
    modalContent.appendChild(modalBody);
    modalContent.appendChild(modalFooter);
    modalDialog.appendChild(modalContent);
    modal.appendChild(modalDialog);
    col.appendChild(modal);

    if (typeof window !== 'undefined' && window.jQuery) {
        window.jQuery(modal).on('hidden.bs.modal', function () {
            resetZoom(modal);
        });
    }

    return col;
}

/**
 * Fetch image posts from a subreddit and render them safely into #myItemList.
 * @param {string} subReddit
 * @returns {Promise<void>}
 */
function getContent(subReddit) {
    const itemList = document.getElementById('myItemList');
    if (!itemList) {
        return Promise.resolve();
    }

    if (typeof subReddit !== 'string' || !subReddit.trim()) {
        showStatusMessage(itemList, 'Please select a valid subreddit.', true);
        return Promise.resolve();
    }

    const cleanSubreddit = subReddit.trim();
    const requestId = ++activeRequestId;
    const url = 'https://www.reddit.com/r/' + encodeURIComponent(cleanSubreddit) + '.json';

    showStatusMessage(itemList, 'Loading images from r/' + cleanSubreddit + '...', false);

    return fetch(url)
        .then(function (response) {
            if (!response.ok) {
                throw new Error('Reddit returned status ' + response.status);
            }
            return response.json();
        })
        .then(function (data) {
            if (requestId !== activeRequestId) {
                return;
            }
            if (!data || !data.data || !Array.isArray(data.data.children)) {
                throw new Error('Unexpected response format from Reddit.');
            }

            const cardInfos = [];
            data.data.children.forEach(function (element) {
                const post = element && element.data;
                const link = post && post.url;
                if (isValidHttpsUrl(link) && link.startsWith('https://i.redd.it/')) {
                    cardInfos.push({
                        title: post.title,
                        author: post.author,
                        upvotes: post.ups,
                        url: link
                    });
                }
            });

            clearElement(itemList);
            if (cardInfos.length === 0) {
                showStatusMessage(itemList, 'No direct Reddit images found in r/' + cleanSubreddit + '.', false);
                return;
            }

            const fragment = document.createDocumentFragment();
            cardInfos.forEach(function (cardInfo) {
                const cardNode = makeList(cardInfo);
                if (cardNode) {
                    fragment.appendChild(cardNode);
                }
            });
            itemList.appendChild(fragment);
        })
        .catch(function (err) {
            if (requestId !== activeRequestId) {
                return;
            }
            console.error('Failed to load subreddit:', err);
            showStatusMessage(
                itemList,
                'Unable to load r/' + cleanSubreddit + '. Please try again or pick another subreddit.',
                true
            );
        });
}

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
        const buttons = document.querySelectorAll('[data-subreddit]');
        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                const subreddit = btn.getAttribute('data-subreddit');
                const dropdownToggle = document.getElementById('dropdownMenuButton');
                if (dropdownToggle && subreddit) {
                    dropdownToggle.textContent = 'r/' + subreddit;
                }
                getContent(subreddit);
            });
        });
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' || event.key === 'Esc') {
            closeZoomedPreview();
        }
    });
}
