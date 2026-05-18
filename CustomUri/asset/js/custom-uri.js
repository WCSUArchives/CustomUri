document.addEventListener('DOMContentLoaded', function () {

    function buildSearchUrl(text, propertyId) {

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

        // Find nearby metadata browse link
        const container = link.closest('.value');

        if (!container) {
            return;
        }

        const browseLink =
            container.querySelector('a.metadata-browse-link');

        if (!browseLink) {
            return;
        }

        try {

            const browseUrl = new URL(browseLink.href);

            // Get the ACTUAL property from Omeka's generated URL
            const propertyId =
                browseUrl.searchParams.get('property[0][property]');

            if (!propertyId) {
                return;
            }

            // Build corrected search URL
            link.href = buildSearchUrl(text, propertyId);

        } catch (e) {

            console.warn(
                'Could not parse metadata browse link:',
                browseLink.href
            );
        }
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

                console.warn(
                    'CustomUri could not parse URL:',
                    link.href
                );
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
