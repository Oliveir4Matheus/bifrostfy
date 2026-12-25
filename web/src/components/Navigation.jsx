import {
  Alert,
  AlertTitle,
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Link,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Portal,
  Toolbar,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import * as React from "react";
import { useContext, useState } from "react";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import SettingsIcon from "@mui/icons-material/Settings";
import AddIcon from "@mui/icons-material/Add";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useLocation, useNavigate } from "react-router-dom";
import ChatBubble from "@mui/icons-material/ChatBubble";
import MoreVert from "@mui/icons-material/MoreVert";
import NotificationsOffOutlined from "@mui/icons-material/NotificationsOffOutlined";
import Send from "@mui/icons-material/Send";
import ArticleIcon from "@mui/icons-material/Article";
import { Trans, useTranslation } from "react-i18next";
import CelebrationIcon from "@mui/icons-material/Celebration";
import SubscribeDialog from "./SubscribeDialog";
import LegalLinks from "./LegalLinks";
import { openUrl, topicDisplayName, topicUrl } from "../app/utils";
import routes from "./routes";
import { ConnectionState } from "../app/Connection";
import subscriptionManager from "../app/SubscriptionManager";
import notifier from "../app/Notifier";
import config from "../app/config";
import { Permission, Role } from "../app/AccountApi";
import UpgradeDialog from "./UpgradeDialog";
import AccountContext from "./AccountContext";
import { PermissionDenyAll, PermissionRead, PermissionReadWrite, PermissionWrite } from "./ReserveIcons";
import { SubscriptionPopup } from "./SubscriptionPopup";
import { useNotificationPermissionListener, useVersionChangeListener } from "./hooks";
import { usePrefCache } from "./PrefCache";
import prefs from "../app/Prefs";

const navWidth = 280;
const collapsedWidth = 72;
const sidebarTransition = (theme) => theme.transitions.create("width", { duration: 220 });
const collapsedItemSx = { mx: "auto", width: 44, minHeight: 44, px: 0, justifyContent: "center" };
const collapsedIconSx = { minWidth: 0, justifyContent: "center", color: "inherit" };

const NavButton = ({ label, icon, selected = false, onClick, collapsed }) => {
  const button = (
    <ListItemButton
      onClick={onClick}
      selected={selected}
      aria-label={collapsed ? label : undefined}
      sx={collapsed ? collapsedItemSx : undefined}
    >
      <ListItemIcon sx={collapsed ? collapsedIconSx : undefined}>{icon}</ListItemIcon>
      {!collapsed && <ListItemText primary={label} />}
    </ListItemButton>
  );
  if (!collapsed) {
    return button;
  }
  return (
    <Tooltip title={label} placement="right">
      {button}
    </Tooltip>
  );
};

const Navigation = (props) => {
  const { t } = useTranslation();
  const collapsed = Boolean(props.collapsed);
  const currentWidth = collapsed ? Navigation.collapsedWidth : Navigation.width;
  const toggleLabel = t(collapsed ? "nav_sidebar_expand" : "nav_sidebar_collapse");

  return (
    <Box
      component="nav"
      role="navigation"
      sx={{ width: { sm: currentWidth }, flexShrink: { sm: 0 }, transition: (theme) => sidebarTransition(theme) }}
    >
      {/* Mobile drawer; only shown if menu icon clicked (mobile open) and display is small */}
      <Drawer
        variant="temporary"
        role="menubar"
        open={props.mobileDrawerOpen}
        onClose={props.onMobileDrawerToggle}
        ModalProps={{ keepMounted: true }} // Better open performance on mobile.
        sx={{
          display: { xs: "block", sm: "none" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: navWidth, backgroundImage: "none" },
        }}
      >
        <NavList {...props} collapsed={false} />
      </Drawer>
      {/* Big screen drawer; persistent, shown if screen is big */}
      <Drawer
        open
        variant="permanent"
        role="menubar"
        sx={{
          display: { xs: "none", sm: "block" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: currentWidth,
            overflowX: "hidden",
            transition: (theme) => sidebarTransition(theme),
          },
        }}
      >
        <NavList {...props} collapsed={collapsed} />
      </Drawer>
      {/* Rail handle, styled after MimirBot's rail shell */}
      <Box
        component="button"
        type="button"
        onClick={props.onToggleCollapsed}
        aria-label={toggleLabel}
        title={toggleLabel}
        aria-expanded={!collapsed}
        sx={{
          display: { xs: "none", sm: "flex" },
          position: "fixed",
          left: `calc(${currentWidth}px - 7px)`,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 1210,
          width: 14,
          height: 72,
          alignItems: "center",
          justifyContent: "center",
          p: 0,
          border: "1px solid",
          borderLeft: 0,
          borderColor: collapsed ? "primary.main" : "divider",
          borderTopRightRadius: 10,
          borderBottomRightRadius: 10,
          bgcolor: collapsed ? "action.hover" : (theme) => theme.palette.bifrost.panel,
          color: collapsed ? "text.secondary" : "text.disabled",
          cursor: "pointer",
          boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.08)",
          transition: (theme) => theme.transitions.create(["left", "background-color", "color"], { duration: 220 }),
          "&:hover": {
            bgcolor: "action.hover",
            color: "text.primary",
          },
          "&:focus-visible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: 1,
          },
        }}
      >
        {collapsed ? <ChevronRightIcon sx={{ fontSize: 16 }} /> : <ChevronLeftIcon sx={{ fontSize: 16 }} />}
      </Box>
    </Box>
  );
};
Navigation.width = navWidth;
Navigation.collapsedWidth = collapsedWidth;

const NavList = (props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { account } = useContext(AccountContext);
  const { notificationAlertDismissed } = usePrefCache();
  const [subscribeDialogKey, setSubscribeDialogKey] = useState(0);
  const [subscribeDialogOpen, setSubscribeDialogOpen] = useState(false);
  const [versionChanged, setVersionChanged] = useState(false);

  const handleVersionChange = () => {
    setVersionChanged(true);
  };

  useVersionChangeListener(handleVersionChange);

  const handleSubscribeReset = () => {
    setSubscribeDialogOpen(false);
    setSubscribeDialogKey((prev) => prev + 1);
  };

  const handleSubscribeSubmit = (subscription) => {
    console.log(`[Navigation] New subscription: ${subscription.id}`, subscription);
    handleSubscribeReset();
    navigate(routes.forSubscription(subscription));
  };

  const isAdmin = account?.role === Role.ADMIN;
  const isPaid = account?.billing?.subscription;
  const hasTier = !!account?.tier;
  const showUpgradeBanner = config.enable_payments && !isAdmin && !isPaid && !hasTier;
  const showSubscriptionsList = props.subscriptions?.length > 0;
  const notificationPermissionRequired = useNotificationPermissionListener(() => notifier.notRequested());
  const notificationPermissionDenied = useNotificationPermissionListener(() => notifier.denied());
  const showNotificationPermissionRequired = notificationPermissionRequired && !notificationAlertDismissed;
  const showNotificationPermissionDenied = notificationPermissionDenied && !notificationAlertDismissed;
  const showNotificationIOSInstallRequired = notifier.iosSupportedButInstallRequired();
  const showNotificationBrowserNotSupportedBox = !showNotificationIOSInstallRequired && !notifier.browserSupported();
  const showNotificationContextNotSupportedBox = notifier.browserSupported() && !notifier.contextSupported(); // Only show if notifications are generally supported in the browser

  const alertVisible =
    versionChanged ||
    showNotificationPermissionRequired ||
    showNotificationPermissionDenied ||
    showNotificationIOSInstallRequired ||
    showNotificationBrowserNotSupportedBox ||
    showNotificationContextNotSupportedBox;
  const collapsed = Boolean(props.collapsed);
  const alertTitle = versionChanged
    ? t("version_update_available_title")
    : showNotificationPermissionRequired
      ? t("alert_notification_permission_required_title")
      : showNotificationPermissionDenied
        ? t("alert_notification_permission_denied_title")
        : showNotificationIOSInstallRequired
          ? t("alert_notification_ios_install_required_title")
          : t("alert_not_supported_title");

  return (
    <>
      <Toolbar sx={{ display: { xs: "none", sm: "block" } }} />
      {/* The list scrolls on its own, so the upgrade banner below it never covers the last items */}
      <List
        component="nav"
        sx={{
          paddingTop: { xs: 0, sm: alertVisible ? 0 : "" },
          flexGrow: 1,
          overflowY: "auto",
          px: collapsed ? 0 : undefined,
          "& .MuiListItemButton-root": collapsed ? collapsedItemSx : { mx: 1, width: "calc(100% - 16px)" },
          "& .MuiListItemIcon-root": collapsed ? collapsedIconSx : undefined,
          "& .MuiListSubheader-root": collapsed ? { display: "none" } : { pl: 2.5 },
        }}
      >
        {alertVisible && collapsed && (
          <NavButton
            label={alertTitle}
            icon={<WarningAmberIcon color="warning" />}
            onClick={props.onToggleCollapsed}
            collapsed={collapsed}
          />
        )}
        {!collapsed && versionChanged && <VersionUpdateBanner />}
        {!collapsed && showNotificationPermissionRequired && <NotificationPermissionRequired />}
        {!collapsed && showNotificationPermissionDenied && <NotificationPermissionDeniedAlert />}
        {!collapsed && showNotificationBrowserNotSupportedBox && <NotificationBrowserNotSupportedAlert />}
        {!collapsed && showNotificationContextNotSupportedBox && <NotificationContextNotSupportedAlert />}
        {!collapsed && showNotificationIOSInstallRequired && <NotificationIOSInstallRequiredAlert />}
        {!collapsed && alertVisible && <Divider />}
        <NavButton
          label={t("nav_button_all_notifications")}
          icon={<ChatBubble />}
          selected={location.pathname === config.app_root}
          onClick={() => navigate(routes.app)}
          collapsed={collapsed}
        />
        <NavButton
          label={t("nav_button_publish_message")}
          icon={<Send />}
          onClick={() => props.onPublishMessageClick()}
          collapsed={collapsed}
        />
        <NavButton
          label={t("nav_button_subscribe")}
          icon={<AddIcon />}
          onClick={() => setSubscribeDialogOpen(true)}
          collapsed={collapsed}
        />
        {showSubscriptionsList && (
          <>
            {!collapsed && <ListSubheader>{t("nav_topics_title")}</ListSubheader>}
            <SubscriptionList subscriptions={props.subscriptions} selectedSubscription={props.selectedSubscription} collapsed={collapsed} />
          </>
        )}
        {!collapsed && <Divider sx={{ my: 1 }} />}
        <NavButton
          label={t("nav_button_settings")}
          icon={<SettingsIcon />}
          selected={location.pathname === routes.settings || location.pathname === routes.account}
          onClick={() => navigate(routes.settings)}
          collapsed={collapsed}
        />
        <NavButton label={t("nav_button_documentation")} icon={<ArticleIcon />} onClick={() => openUrl("/docs")} collapsed={collapsed} />
      </List>
      {!collapsed && <LegalLinks sx={{ px: 2, py: 1.5 }} />}
      {!collapsed && showUpgradeBanner && (
        // The promo banner is keyed by mode so its palette switches with the theme.
        <UpgradeBanner key={`upgrade-banner-${theme.palette.mode}`} />
      )}
      <SubscribeDialog
        key={`subscribeDialog${subscribeDialogKey}`} // Resets dialog when canceled/closed
        open={subscribeDialogOpen}
        subscriptions={props.subscriptions}
        onCancel={handleSubscribeReset}
        onSuccess={handleSubscribeSubmit}
      />
    </>
  );
};

const UpgradeBanner = () => {
  const theme = useTheme();
  const tokens = theme.palette.bifrost;
  const { t } = useTranslation();
  const [dialogKey, setDialogKey] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleClick = () => {
    setDialogKey((k) => k + 1);
    setDialogOpen(true);
  };

  return (
    <Box sx={{ flexShrink: 0, backgroundColor: tokens.inset, borderTop: `1px solid ${tokens.hairline}` }}>
      <ListItemButton onClick={handleClick} sx={{ pt: 2, pb: 2 }}>
        <ListItemIcon>
          <CelebrationIcon sx={{ color: tokens.accent }} fontSize="large" />
        </ListItemIcon>
        <ListItemText
          sx={{ ml: 1 }}
          primary={t("nav_upgrade_banner_label")}
          secondary={t("nav_upgrade_banner_description")}
          primaryTypographyProps={{
            style: {
              fontWeight: 600,
              fontSize: "1rem",
              color: tokens.accentText,
            },
          }}
          secondaryTypographyProps={{
            style: {
              fontSize: "0.875rem",
            },
          }}
        />
      </ListItemButton>
      <UpgradeDialog key={`upgradeDialog${dialogKey}`} open={dialogOpen} onCancel={() => setDialogOpen(false)} />
    </Box>
  );
};

const SubscriptionList = (props) => {
  const sortedSubscriptions = props.subscriptions
    .filter((s) => !s.internal)
    .sort((a, b) => (topicUrl(a.baseUrl, a.topic) < topicUrl(b.baseUrl, b.topic) ? -1 : 1));
  return (
    <>
      {sortedSubscriptions.map((subscription) => (
        <SubscriptionItem
          key={subscription.id}
          subscription={subscription}
          selected={props.selectedSubscription && props.selectedSubscription.id === subscription.id}
          collapsed={props.collapsed}
        />
      ))}
    </>
  );
};

const SubscriptionItem = (props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);

  const { subscription } = props;
  const iconBadge = subscription.new <= 99 ? subscription.new : "99+";
  const displayName = topicDisplayName(subscription);
  const ariaLabel = subscription.state === ConnectionState.Connecting ? `${displayName} (${t("nav_button_connecting")})` : displayName;
  const tooltipLabel = subscription.mutedUntil > 0 ? `${displayName} — ${t("nav_button_muted")}` : displayName;
  const collapsed = Boolean(props.collapsed);
  const icon =
    subscription.state === ConnectionState.Connecting ? (
      <CircularProgress size="24px" />
    ) : (
      <Badge badgeContent={iconBadge} invisible={subscription.new === 0} color="primary">
        <ChatBubbleOutlineIcon />
      </Badge>
    );

  const handleClick = async () => {
    navigate(routes.forSubscription(subscription));
    await subscriptionManager.markNotificationsRead(subscription.id);
  };

  const item = (
    <ListItemButton
      onClick={handleClick}
      selected={props.selected}
      aria-label={ariaLabel}
      aria-live="polite"
      sx={collapsed ? collapsedItemSx : undefined}
    >
      <ListItemIcon sx={collapsed ? collapsedIconSx : undefined}>{icon}</ListItemIcon>
      {!collapsed && (
        <>
          <ListItemText
            primary={displayName}
            primaryTypographyProps={{
              style: { overflow: "hidden", textOverflow: "ellipsis" },
            }}
          />
          {subscription.reservation?.everyone && (
            <ListItemIcon edge="end" sx={{ minWidth: "26px" }}>
              {subscription.reservation?.everyone === Permission.READ_WRITE && (
                <Tooltip title={t("prefs_reservations_table_everyone_read_write")}>
                  <PermissionReadWrite size="small" />
                </Tooltip>
              )}
              {subscription.reservation?.everyone === Permission.READ_ONLY && (
                <Tooltip title={t("prefs_reservations_table_everyone_read_only")}>
                  <PermissionRead size="small" />
                </Tooltip>
              )}
              {subscription.reservation?.everyone === Permission.WRITE_ONLY && (
                <Tooltip title={t("prefs_reservations_table_everyone_write_only")}>
                  <PermissionWrite size="small" />
                </Tooltip>
              )}
              {subscription.reservation?.everyone === Permission.DENY_ALL && (
                <Tooltip title={t("prefs_reservations_table_everyone_deny_all")}>
                  <PermissionDenyAll size="small" />
                </Tooltip>
              )}
            </ListItemIcon>
          )}
          {subscription.mutedUntil > 0 && (
            <ListItemIcon edge="end" sx={{ minWidth: "26px" }} aria-label={t("nav_button_muted")}>
              <Tooltip title={t("nav_button_muted")}>
                <NotificationsOffOutlined />
              </Tooltip>
            </ListItemIcon>
          )}
          <ListItemIcon edge="end" sx={{ minWidth: "26px" }}>
            <IconButton
              size="small"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setMenuAnchorEl(e.currentTarget);
              }}
            >
              <MoreVert fontSize="small" />
            </IconButton>
          </ListItemIcon>
        </>
      )}
    </ListItemButton>
  );

  return (
    <>
      {collapsed ? (
        <Tooltip title={tooltipLabel} placement="right">
          {item}
        </Tooltip>
      ) : (
        item
      )}
      <Portal>
        <SubscriptionPopup subscription={subscription} anchor={menuAnchorEl} onClose={() => setMenuAnchorEl(null)} />
      </Portal>
    </>
  );
};

// Sidebar warnings use a smaller font than the default 1rem, so they take up less of the narrow sidebar
const navAlertSx = { paddingTop: 2, "& .MuiAlertTitle-root, & .MuiTypography-root": { fontSize: "0.9rem" } };

const NotificationPermissionRequired = () => {
  const { t } = useTranslation();
  const requestPermission = async () => {
    await notifier.maybeRequestPermission();
  };
  return (
    <Alert severity="warning" sx={navAlertSx} onClose={dismissNotificationAlert}>
      <AlertTitle>{t("alert_notification_permission_required_title")}</AlertTitle>
      <Typography gutterBottom>{t("alert_notification_permission_required_description")}</Typography>
      <Button sx={{ float: "right" }} color="inherit" size="small" onClick={requestPermission}>
        {t("alert_notification_permission_required_button")}
      </Button>
    </Alert>
  );
};

const NotificationPermissionDeniedAlert = () => {
  const { t } = useTranslation();
  return (
    <Alert severity="warning" sx={navAlertSx} onClose={dismissNotificationAlert}>
      <AlertTitle>{t("alert_notification_permission_denied_title")}</AlertTitle>
      <Typography gutterBottom>{t("alert_notification_permission_denied_description")}</Typography>
    </Alert>
  );
};

// Remembers that one of the two alerts above was closed, so neither shows again in this browser
const dismissNotificationAlert = async () => {
  await prefs.setNotificationAlertDismissed(true);
};

const NotificationIOSInstallRequiredAlert = () => {
  const { t } = useTranslation();
  return (
    <Alert severity="warning" sx={navAlertSx}>
      <AlertTitle>{t("alert_notification_ios_install_required_title")}</AlertTitle>
      <Typography gutterBottom>{t("alert_notification_ios_install_required_description")}</Typography>
    </Alert>
  );
};

const NotificationBrowserNotSupportedAlert = () => {
  const { t } = useTranslation();
  return (
    <Alert severity="warning" sx={navAlertSx}>
      <AlertTitle>{t("alert_not_supported_title")}</AlertTitle>
      <Typography gutterBottom>{t("alert_not_supported_description")}</Typography>
    </Alert>
  );
};

const NotificationContextNotSupportedAlert = () => {
  const { t } = useTranslation();
  return (
    <Alert severity="warning" sx={navAlertSx}>
      <AlertTitle>{t("alert_not_supported_title")}</AlertTitle>
      <Typography gutterBottom>
        <Trans
          i18nKey="alert_not_supported_context_description"
          components={{
            mdnLink: <Link href="https://developer.mozilla.org/en-US/docs/Web/API/notification" target="_blank" rel="noopener" />,
          }}
        />
      </Typography>
    </Alert>
  );
};

const VersionUpdateBanner = () => {
  const { t } = useTranslation();
  const handleRefresh = () => {
    window.location.reload();
  };
  return (
    <Alert severity="info" sx={{ paddingTop: 2 }}>
      <AlertTitle>{t("version_update_available_title")}</AlertTitle>
      <Typography gutterBottom>{t("version_update_available_description")}</Typography>
      <Button sx={{ float: "right" }} color="inherit" size="small" onClick={handleRefresh}>
        {t("common_refresh")}
      </Button>
    </Alert>
  );
};

export default Navigation;
