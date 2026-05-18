document.addEventListener('DOMContentLoaded', function () {

   function buildSearchUrl(text, propertyId) {

    const isAdmin =
        window.location.pathname.includes('/admin/');

    // -------------------------
    // ADMIN INTERFACE
    // -------------------------
    if (isAdmin) {

        return (
            `${window.location.origin}/omeka-s/admin/item?` +
            `property%5B0%5D%5Bproperty%5D=${propertyId}&` +
            `property%5B0%5D%5Btype%5D=eq&` +
            `property%5B0%5D%5Btext%5D=${encodeURIComponent(text)}`
        );
    }

    // -------------------------
    // PUBLIC SITE
    // -------------------------
    const pathParts = window.location.pathname.split('/');
    const sIndex = pathParts.indexOf('s');

    let basePath = '';
    let siteSlug = '';

    if (sIndex > 0 && pathParts.length > sIndex + 1) {
        basePath = pathParts.slice(0, sIndex).join('/');
        siteSlug = pathParts[sIndex + 1];
    }

    return (
        `${basePath}/s/${siteSlug}/item?` +
        `Search=&` +
        `property%5B0%5D%5Bproperty%5D=${propertyId}&` +
        `property%5B0%5D%5Btype%5D=eq&` +
        `property%5B0%5D%5Btext%5D=${encodeURIComponent(text)}`
    );
}

    function updateUriValueLinks(root = document) {

        root.querySelectorAll('a.uri-value-link').forEach(function(link) {

            if (link.dataset.customUriProcessed) {
                return;
            }

            link.dataset.customUriProcessed = '1';

            const text = link.textContent.trim();

            let propertyId = null;

            // -----------------------------
            // 1. BEST METHOD: use Omeka's own browse link
            // -----------------------------
            const container = link.closest('.value, .property, dd');

            if (container) {

                const browseLink =
                    container.querySelector('a.metadata-browse-link');

                if (browseLink) {

                    try {

                        const url = new URL(browseLink.href);

                        propertyId =
                            url.searchParams.get('property[0][property]');

                    } catch (e) {
                        // ignore parse errors
                    }
                }
            }

            // -----------------------------
            // 2. FALLBACK: Freedom theme label detection
            // -----------------------------
            if (!propertyId) {

                const propertyBlock = link.closest('.property');

                if (propertyBlock) {

                    const heading =
                        propertyBlock.querySelector('h4, h3, .property-label');

                    if (heading) {

                        const name =
                            heading.textContent.trim().toLowerCase();

                        const map = {
                            'title': 1,
                            'creator': 2,
                            'subject': 3,
                            'description': 4,
                            'publisher': 5,
                            'contributor': 6,
                            'date': 7,
                            'type': 8,
                            'format': 9,
                            'identifier': 10,
                            'source': 11,
                            'language': 12,
                            'relation': 13,
                            'coverage': 14,
                            'rights': 15
                        };

                        propertyId = map[name] || null;
                    }
                }
            }

            // -----------------------------
            // 3. FINAL FALLBACK (last resort)
            // -----------------------------
            if (!propertyId) {
                return;
            }

            // -----------------------------
            // 4. Build final search URL
            // -----------------------------
            link.href = buildSearchUrl(text, propertyId);
        });
    }

    function updateMetadataBrowseLinks(root = document) {

        root.querySelectorAll('a.metadata-browse-link').forEach(function(link) {

            if (link.dataset.customMetadataProcessed) {
                return;
            }

            link.dataset.customMetadataProcessed = '1';

            try {

                const url = new URL(link.href);

                const authorityUri =
                    url.searchParams.get('property[0][text]');

                if (
                    authorityUri &&
                    (
                        authorityUri.startsWith('http://') ||
                        authorityUri.startsWith('https://')
                    )
                ) {
                    link.href = authorityUri;
                    link.textContent = 'View authority record';
                }

            } catch (e) {
                console.warn('CustomUri parse error:', link.href);
            }
        });
    }

    function processAll(root = document) {
        updateUriValueLinks(root);
        updateMetadataBrowseLinks(root);
    }

    processAll();

    const observer = new MutationObserver(function(mutations) {

        mutations.forEach(function(mutation) {

            mutation.addedNodes.forEach(function(node) {

                if (node.nodeType === 1) {
                    processAll(node);
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    document.body.dataset.customuri = 'loaded';
});
