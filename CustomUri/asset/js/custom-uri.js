document.addEventListener('DOMContentLoaded', function () {

    function buildSearchUrl(text) {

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
            `property%5B0%5D%5Bproperty%5D=2&` +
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

            link.href = buildSearchUrl(text);
        });
    }

    function updateMetadataBrowseLinks(root = document) {

        root.querySelectorAll('a.metadata-browse-link').forEach(function(link) {

            if (link.dataset.customMetadataProcessed) {
                return;
            }

            link.dataset.customMetadataProcessed = '1';

            try {

                // Parse existing href
                const url = new URL(link.href);

                // Extract property[0][text]
                const authorityUri =
                    url.searchParams.get('property[0][text]');

                // Only proceed if it looks like a real URI
                if (authorityUri &&
                    (authorityUri.startsWith('http://') ||
                     authorityUri.startsWith('https://'))) {

                    // Replace href
                    link.href = authorityUri;

                    // Replace visible text
                    link.textContent = 'View authority record';
                }

            } catch (e) {

                console.warn('CustomUri could not parse URL:', link.href);
            }
        });
    }

    function processAll(root = document) {

        updateUriValueLinks(root);

        updateMetadataBrowseLinks(root);
    }

    // Initial run
    processAll();

    // Watch dynamic content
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
