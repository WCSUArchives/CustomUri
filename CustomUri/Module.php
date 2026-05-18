<?php

namespace CustomUri;

use Omeka\Module\AbstractModule;
use Laminas\Mvc\MvcEvent;

class Module extends AbstractModule
{
    public function onBootstrap(MvcEvent $event)
    {
        $services = $event->getApplication()->getServiceManager();
        $view = $services->get('ViewRenderer');

        // 🔥 FIX: force correct base-aware URL generation
        $basePath = $event->getRequest()->getBasePath();

        $view->headScript()->appendFile(
            $basePath . '/modules/CustomUri/asset/js/custom-uri.js'
        );
    }
}

